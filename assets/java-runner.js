(function () {
  // =========================================================================
  // 1. TOKENIZATION & COMMENT/STRING MASKING (Preserves Exact Line Numbers!)
  // =========================================================================
  function maskStringsAndComments(raw) {
    const code = String(raw || '').replace(/\r\n/g, '\n');
    const strings = [];
    let out = '';
    const errors = [];
    let i = 0;
    let line = 1;
    const n = code.length;

    while (i < n) {
      const ch = code[i];
      const next = code[i + 1];

      if (ch === '\n') {
        out += '\n';
        line++;
        i++;
        continue;
      }

      // Line comment
      if (ch === '/' && next === '/') {
        while (i < n && code[i] !== '\n') i++;
        continue;
      }

      // Block comment
      if (ch === '/' && next === '*') {
        const startLine = line;
        i += 2;
        let closed = false;
        while (i < n) {
          if (code[i] === '\n') { out += '\n'; line++; i++; continue; }
          if (code[i] === '*' && code[i + 1] === '/') { i += 2; closed = true; break; }
          i++;
        }
        if (!closed) {
          errors.push({
            line: startLine,
            severity: 'error',
            title: '多行注释未闭合',
            detail: `第 ${startLine} 行开始的 /* 注释缺少结束符号 */`,
            fixHint: '在注释结尾处补上 */'
          });
        }
        out += ' ';
        continue;
      }

      // String or char literal
      if (ch === '"' || ch === "'") {
        const quote = ch;
        const startLine = line;
        let lit = ch;
        i++;
        let closed = false;
        while (i < n) {
          const c = code[i];
          if (c === '\n') break;
          lit += c;
          i++;
          if (c === '\\' && i < n) {
            lit += code[i];
            i++;
            continue;
          }
          if (c === quote) { closed = true; break; }
        }
        if (!closed) {
          errors.push({
            line: startLine,
            severity: 'error',
            title: quote === '"' ? '字符串引号未闭合' : '字符单引号未闭合',
            detail: `第 ${startLine} 行的 ${quote} 缺少配对的结束引号`,
            fixHint: `检查第 ${startLine} 行，补齐缺失的 ${quote}`
          });
        }
        const idx = strings.length;
        strings.push(lit);
        out += `__LIT_${idx}__`;
        continue;
      }

      out += ch;
      i++;
    }

    return { masked: out, strings, lexicalErrors: errors };
  }

  function unmaskLiterals(code, strings) {
    return code.replace(/__LIT_(\d+)__/g, (_, idx) => strings[Number(idx)] || '""');
  }

  // =========================================================================
  // 2. STATIC SYNTAX, SEMANTIC & EXAM-RULE DIAGNOSTIC ANALYZER
  // =========================================================================
  function analyzeDiagnostics(rawCode, q) {
    const src = String(rawCode || '').replace(/\r\n/g, '\n');
    const diagnostics = [];

    if (!src.trim()) {
      diagnostics.push({
        line: 1,
        severity: 'error',
        title: '代码区为空',
        detail: '尚未编写任何 Java 代码。',
        fixHint: '可以先参考起始框架逐步填入字段、方法头与逻辑语句。'
      });
      return diagnostics;
    }

    const { masked, strings, lexicalErrors } = maskStringsAndComments(src);
    diagnostics.push(...lexicalErrors);

    // 2.1 Bracket / Brace / Paren Balance Check (exact line numbers)
    const stack = [];
    const pairs = { '{': '}', '(': ')', '[': ']' };
    const closing = { '}': '{', ')': '(', ']': '[' };
    const mLines = masked.split('\n');

    for (let li = 0; li < mLines.length; li++) {
      const ln = mLines[li];
      for (let ci = 0; ci < ln.length; ci++) {
        const ch = ln[ci];
        if (pairs[ch]) {
          stack.push({ ch, line: li + 1, col: ci + 1 });
        } else if (closing[ch]) {
          if (stack.length === 0) {
            diagnostics.push({
              line: li + 1,
              severity: 'error',
              title: `多余的闭合符号 '${ch}'`,
              detail: `第 ${li + 1} 行出现了没有配对左括号的 '${ch}'。`,
              fixHint: `检查第 ${li + 1} 行是否多写了 '${ch}'，或前面漏写了 '${closing[ch]}'`
            });
          } else {
            const top = stack.pop();
            if (top.ch !== closing[ch]) {
              diagnostics.push({
                line: li + 1,
                severity: 'error',
                title: `括号不匹配：期望 '${pairs[top.ch]}' 但遇到 '${ch}'`,
                detail: `第 ${top.line} 行的 '${top.ch}' 在第 ${li + 1} 行遇到了不匹配的 '${ch}'。`,
                fixHint: `核对第 ${top.line} 行到第 ${li + 1} 行的花括号/圆括号嵌套。`
              });
            }
          }
        }
      }
    }
    while (stack.length > 0) {
      const unclosed = stack.pop();
      diagnostics.push({
        line: unclosed.line,
        severity: 'error',
        title: `符号 '${unclosed.ch}' 未闭合`,
        detail: `第 ${unclosed.line} 行的 '${unclosed.ch}' 一直到文件末尾都没有找到对应的 '${pairs[unclosed.ch]}'。`,
        fixHint: `在对应代码块或表达式末尾补上 '${pairs[unclosed.ch]}'`
      });
    }

    // 2.2 Per-line Java Beginner Mistakes & Missing Semicolons
    const rawLines = src.split('\n');
    const classNames = new Set();
    const ifaceMethods = {}; // ifaceName -> Set(methodNames)
    const classImplements = []; // { cls, ifaces, startLine, endLine }

    // Collect class & interface headers
    for (let i = 0; i < mLines.length; i++) {
      const cm = mLines[i].match(/\bclass\s+([A-Za-z_$]\w*)/);
      if (cm) classNames.add(cm[1]);
    }

    // Parse interface method names
    const ifaceRe = /\binterface\s+([A-Za-z_$]\w*)[^{]*\{([\s\S]*?)\}/g;
    let im;
    while ((im = ifaceRe.exec(masked)) !== null) {
      const ifName = im[1];
      const body = im[2];
      const mSet = new Set();
      const mmRe = /\b([A-Za-z_$]\w*)\s*\([^)]*\)\s*;/g;
      let mm;
      while ((mm = mmRe.exec(body)) !== null) mSet.add(mm[1]);
      ifaceMethods[ifName] = mSet;
    }

    // Check line-by-line rules
    for (let i = 0; i < mLines.length; i++) {
      const lineNo = i + 1;
      const trimmed = mLines[i].trim();
      if (!trimmed) continue;

      // Chinese punctuation outside strings
      if (/[；，（）“”‘’]/.test(trimmed)) {
        diagnostics.push({
          line: lineNo,
          severity: 'error',
          title: '检测到中文全角符号',
          detail: `第 ${lineNo} 行代码包含中文全角标点（如 ；，（ ）或中文引号），Java 编译器无法识别。`,
          fixHint: '请切换英文输入法，将全角标点替换为英文半角符号 ; , ( ) " "'
        });
      }

      // Illegal modifier combinations
      if (/\babstract\b/.test(trimmed) && /\b(private|final|static|native)\b/.test(trimmed)) {
        const badMod = trimmed.match(/\b(private|final|static|native)\b/)[1];
        diagnostics.push({
          line: lineNo,
          severity: 'error',
          title: `非法修饰符组合：abstract 与 ${badMod}`,
          detail: `第 ${lineNo} 行同时使用了 abstract 和 ${badMod}，抽象成员必须留给子类重写，与 ${badMod} 冲突。`,
          fixHint: `删除 ${badMod}，或改为 public / protected abstract`
        });
      }

      // Constructor accidentally given void return type
      const voidCtor = trimmed.match(/\bvoid\s+([A-Z]\w*)\s*\(/);
      if (voidCtor && classNames.has(voidCtor[1])) {
        diagnostics.push({
          line: lineNo,
          severity: 'error',
          title: `构造方法 ${voidCtor[1]} 多写了 void`,
          detail: `第 ${lineNo} 行给构造方法 ${voidCtor[1]} 写了返回类型 void，这会让编译器把它当成普通方法而不是构造方法！`,
          fixHint: `去掉 void，直接写作 public ${voidCtor[1]}(...)`
        });
      }

      // Single '=' inside if(...) or while(...)
      const condMatch = trimmed.match(/\b(?:if|while)\s*\(([^()]+)\)/);
      if (condMatch) {
        const cond = condMatch[1];
        // Allow while ((line = in.readLine()) != null) which has parens around assignment;
        // condMatch excludes inner parens, so check bare a = b without ==, !=, <=, >=
        if (/(?<![=!<>])=(?!=)/.test(cond)) {
          diagnostics.push({
            line: lineNo,
            severity: 'error',
            title: '条件判断中误用了赋值符号 "="',
            detail: `第 ${lineNo} 行条件表达式中出现了单个 '='，在 Java 中比较相等必须使用 '=='。`,
            fixHint: '将条件中的 = 改为 ==（若比较字符串请用 .equals(...)）'
          });
        }
      }

      // String compared using == or != against a string literal
      const litEq = trimmed.match(/(__LIT_\d+__\s*(?:==|!=)|(?:==|!=)\s*__LIT_\d+__)/);
      if (litEq) {
        const idxM = litEq[0].match(/__LIT_(\d+)__/);
        const litVal = idxM ? strings[Number(idxM[1])] : '';
        if (litVal.startsWith('"')) {
          diagnostics.push({
            line: lineNo,
            severity: 'warning',
            title: '不建议用 == / != 比较字符串内容',
            detail: `第 ${lineNo} 行使用了 == / != 与字符串字面量 ${litVal} 比较，这只比较内存地址。`,
            fixHint: `请改用 ${litVal}.equals(变量) 来安全比较字符串内容`
          });
        }
      }

      // Missing semicolon heuristic on clear single-line statements
      if (
        !trimmed.endsWith(';') &&
        !trimmed.endsWith('{') &&
        !trimmed.endsWith('}') &&
        !trimmed.endsWith(':') &&
        !trimmed.endsWith(',') &&
        !trimmed.endsWith('(') &&
        !trimmed.startsWith('@') &&
        !/^(?:public|private|protected|abstract|final|static|class|interface|if|else|for|while|do|switch|try|catch|finally)\b/.test(trimmed) ||
        (/^(?:return|throw|break|continue)\b/.test(trimmed) && !trimmed.endsWith(';'))
      ) {
        // Check if next non-empty line continues this statement
        let nextLine = '';
        for (let k = i + 1; k < mLines.length; k++) {
          if (mLines[k].trim()) { nextLine = mLines[k].trim(); break; }
        }
        const isContinuation =
          /[+\-*/%&|^=<>?!.]$/.test(trimmed) ||
          /^[.+?\-*/&|:,)\{]/.test(nextLine) ||
          /^(?:extends|implements|throws)\b/.test(nextLine);
        const looksLikeStmt =
          /^(?:return|throw|break|continue)\b/.test(trimmed) ||
          /^(?:this\.|super[\.(]|System\.out\.)/.test(trimmed) ||
          /^[A-Za-z_$]\w*(?:\[\d*\])*\s+[A-Za-z_$]\w*\s*=/.test(trimmed) ||
          /^[A-Za-z_$]\w*(?:\.[A-Za-z_$]\w*)*\s*(?:=|\+=|-=|\*=|\/=|\+\+|--|\()/.test(trimmed);

        if (looksLikeStmt && !isContinuation && !trimmed.endsWith(';')) {
          // Make sure it's not a method header whose '{' is on the next line
          const isMethodHeader = /\)\s*$/.test(trimmed) && nextLine.startsWith('{');
          if (!isMethodHeader) {
            diagnostics.push({
              line: lineNo,
              severity: 'error',
              title: '语句末尾可能缺少分号 ";"',
              detail: `第 ${lineNo} 行「${rawLines[i].trim().slice(0, 48)}」末尾没有分号 ';'。`,
              fixHint: `在第 ${lineNo} 行末尾补上英文分号 ;`
            });
          }
        }
      }
    }

    // 2.3 Check interface implementation missing `public`
    const clsHeaderRe = /(abstract\s+)?class\s+([A-Za-z_$]\w*)(?:\s+extends\s+[A-Za-z_$]\w*)?(?:\s+implements\s+([A-Za-z0-9_$,\s]+))?\s*\{/g;
    let chm;
    while ((chm = clsHeaderRe.exec(masked)) !== null) {
      const isAbstract = !!chm[1];
      const clsName = chm[2];
      const implList = chm[3] ? chm[3].split(',').map((s) => s.trim()).filter(Boolean) : [];
      if (isAbstract || !implList.length) continue;

      const bodyStart = chm.index + chm[0].length;
      const bodyEnd = findMatchingBrace(masked, bodyStart - 1);
      if (bodyEnd < 0) continue;
      const bodySlice = masked.slice(bodyStart, bodyEnd);
      const baseLine = masked.slice(0, bodyStart).split('\n').length;

      for (const ifName of implList) {
        const reqMethods = ifaceMethods[ifName];
        if (!reqMethods) continue;
        for (const mName of reqMethods) {
          const mRe = new RegExp(`([^\\n;{}]*?)\\b${mName}\\s*\\([^)]*\\)\\s*\\{`);
          const found = bodySlice.match(mRe);
          if (found) {
            const prefix = found[1] || '';
            if (!/\bpublic\b/.test(prefix)) {
              const offsetLines = bodySlice.slice(0, found.index).split('\n').length - 1;
              const errLine = baseLine + offsetLines;
              diagnostics.push({
                line: errLine,
                severity: 'error',
                title: `实现接口方法 ${mName}() 缺少 public`,
                detail: `第 ${errLine} 行类 ${clsName} 实现接口 ${ifName} 的 ${mName}() 方法时未写 public，缩小了访问权限，在 javac 中会直接编译失败！`,
                fixHint: `在方法返回类型前加上 public，例如 public ... ${mName}()`
              });
            }
          }
        }
      }
    }

    // 2.4 Question-specific exam structural hints (only warnings so user still sees test results)
    const spec = q && TEST_SUITES[q.id];
    if (spec && Array.isArray(spec.ruleChecks)) {
      for (const rule of spec.ruleChecks) {
        if (!rule.test(masked, src)) {
          diagnostics.push({
            line: rule.line || 1,
            severity: 'warning',
            title: rule.title,
            detail: rule.detail,
            fixHint: rule.fixHint
          });
        }
      }
    }

    // Deduplicate identical line+title
    const seen = new Set();
    return diagnostics.filter((d) => {
      const k = `${d.line}|${d.title}`;
      if (seen.has(k)) return false;
      seen.add(k);
      return true;
    }).sort((a, b) => (a.severity === b.severity ? a.line - b.line : (a.severity === 'error' ? -1 : 1)));
  }

  function findMatchingBrace(str, openIdx) {
    let depth = 0;
    for (let i = openIdx; i < str.length; i++) {
      if (str[i] === '{') depth++;
      else if (str[i] === '}') {
        depth--;
        if (depth === 0) return i;
      }
    }
    return -1;
  }

  // =========================================================================
  // 3. BUILT-IN JAVA SUBSET TRANSPILER & ISOLATED SANDBOX RUNTIME
  // =========================================================================
  const JAVA_TYPE_RE = '(?:byte|short|int|long|float|double|boolean|char|void|String|Object|Integer|Double|Boolean|Character|Vector|BufferedReader|FileReader|Connection|Statement|ResultSet|[A-Z][A-Za-z0-9_$]*)(?:\\s*<[^<>]+>)?(?:\\s*\\[\\s*\\])*';

  function splitTopLevelBlocks(masked) {
    // Parse top-level class / interface declarations with their exact bodies
    const classes = [];
    let i = 0;
    const n = masked.length;
    const hdrRe = /(?:(?:public|private|protected|abstract|final|static)\s+)*(class|interface)\s+([A-Za-z_$]\w*)(?:\s+extends\s+([A-Za-z_$]\w*))?(?:\s+implements\s+([A-Za-z0-9_$,\s]+))?\s*\{/g;
    let m;
    while ((m = hdrRe.exec(masked)) !== null) {
      if (m.index < i) continue;
      const openIdx = m.index + m[0].length - 1;
      const closeIdx = findMatchingBrace(masked, openIdx);
      if (closeIdx < 0) break;
      const fullHeader = m[0];
      classes.push({
        kind: m[1],
        isAbstract: /\babstract\b/.test(fullHeader),
        name: m[2],
        superClass: m[3] || null,
        interfaces: m[4] ? m[4].split(',').map((s) => s.trim()).filter(Boolean) : [],
        body: masked.slice(openIdx + 1, closeIdx),
        start: m.index,
        end: closeIdx + 1
      });
      i = closeIdx + 1;
      hdrRe.lastIndex = i;
    }
    return classes;
  }

  function splitClassMembers(body, clsName) {
    // Walks top-level members (fields, constructors, methods, static blocks) inside a class body
    const members = [];
    let i = 0;
    const n = body.length;

    while (i < n) {
      while (i < n && /\s/.test(body[i])) i++;
      if (i >= n) break;

      // Skip annotations like @Override
      if (body[i] === '@') {
        while (i < n && !/\s/.test(body[i])) i++;
        continue;
      }

      // Static initializer block: static { ... }
      const staticBlk = body.slice(i).match(/^static\s*\{/);
      if (staticBlk) {
        const openIdx = i + staticBlk[0].length - 1;
        const closeIdx = findMatchingBrace(body, openIdx);
        if (closeIdx < 0) break;
        members.push({ kind: 'static_block', body: body.slice(openIdx + 1, closeIdx) });
        i = closeIdx + 1;
        continue;
      }

      // Scan until ';' or '{' at paren depth 0
      let pDepth = 0;
      let start = i;
      let term = '';
      while (i < n) {
        const c = body[i];
        if (c === '(') pDepth++;
        else if (c === ')') pDepth = Math.max(0, pDepth - 1);
        else if (pDepth === 0 && (c === ';' || c === '{')) {
          term = c;
          break;
        }
        i++;
      }

      const head = body.slice(start, i).trim();
      if (!head) { i++; continue; }

      if (term === ';') {
        i++;
        // Abstract method or interface method vs field declaration
        const isAbsMethod = /\([^)]*\)\s*(?:throws\s+[A-Za-z0-9_$,\s]+)?$/.test(head);
        if (isAbsMethod) {
          const mm = head.match(/([A-Za-z_$]\w*)\s*\(([^)]*)\)/);
          if (mm) {
            members.push({
              kind: 'abstract_method',
              name: mm[1],
              isStatic: /\bstatic\b/.test(head),
              params: parseParamList(mm[2])
            });
          }
        } else {
          // Field declaration (may have comma-separated names like `private double width, height`)
          const isStatic = /\bstatic\b/.test(head);
          const cleaned = head.replace(/\b(?:public|private|protected|static|final|volatile|transient)\b/g, '').trim();
          const typeAndRest = cleaned.match(new RegExp(`^(${JAVA_TYPE_RE})\\s+([\\s\\S]+)$`));
          if (typeAndRest) {
            const fType = typeAndRest[1].trim();
            const rest = typeAndRest[2].trim();
            // Split declarators by top-level comma
            const decls = splitTopLevelComma(rest);
            for (const d of decls) {
              const eqIdx = d.indexOf('=');
              if (eqIdx >= 0) {
                const fName = d.slice(0, eqIdx).trim().replace(/\[\s*\]/g, '');
                const fInit = d.slice(eqIdx + 1).trim();
                members.push({ kind: 'field', name: fName, type: fType, isStatic, init: fInit });
              } else {
                const fName = d.trim().replace(/\[\s*\]/g, '');
                members.push({ kind: 'field', name: fName, type: fType, isStatic, init: null });
              }
            }
          }
        }
      } else if (term === '{') {
        const closeIdx = findMatchingBrace(body, i);
        if (closeIdx < 0) break;
        const mBody = body.slice(i + 1, closeIdx);
        i = closeIdx + 1;

        // Constructor or Method
        const mm = head.match(/([A-Za-z_$]\w*)\s*\(([^)]*)\)(?:\s*throws\s+[A-Za-z0-9_$,\s]+)?$/);
        if (mm) {
          const name = mm[1];
          const params = parseParamList(mm[2]);
          const beforeName = head.slice(0, mm.index).replace(/\b(?:public|private|protected|static|final|synchronized|abstract|native)\b/g, '').trim();
          const isCtor = name === clsName && beforeName === '';
          const isStatic = /\bstatic\b/.test(head);
          members.push({
            kind: isCtor ? 'ctor' : 'method',
            name,
            returnType: beforeName,
            isStatic,
            params,
            body: mBody
          });
        }
      }
    }
    return members;
  }

  function splitTopLevelComma(str) {
    const out = [];
    let cur = '';
    let d1 = 0, d2 = 0, d3 = 0;
    for (let i = 0; i < str.length; i++) {
      const c = str[i];
      if (c === '(') d1++; else if (c === ')') d1--;
      else if (c === '{') d2++; else if (c === '}') d2--;
      else if (c === '[') d3++; else if (c === ']') d3--;
      if (c === ',' && d1 === 0 && d2 === 0 && d3 === 0) {
        out.push(cur.trim());
        cur = '';
      } else {
        cur += c;
      }
    }
    if (cur.trim()) out.push(cur.trim());
    return out;
  }

  function parseParamList(rawParams) {
    if (!rawParams.trim()) return [];
    return splitTopLevelComma(rawParams).map((p) => {
      const cleaned = p.replace(/\bfinal\b/g, '').trim();
      // Support `String[] args` and `String args[]`
      const m = cleaned.match(/([A-Za-z_$]\w*)\s*(?:\[\s*\])?\s*$/);
      const name = m ? m[1] : 'arg';
      const type = m ? cleaned.slice(0, m.index).trim() : 'Object';
      return { name, type };
    });
  }

  function defaultValueForType(typeStr) {
    const t = String(typeStr || '').trim();
    if (/\[\]/.test(t)) return 'null';
    if (/^(?:byte|short|int|long|float|double)$/.test(t)) return '0';
    if (t === 'boolean') return 'false';
    if (t === 'char') return "'\\0'";
    return 'null';
  }

  function transformJavaStatements(rawBody, scopeInfo) {
    // scopeInfo: { className, isStatic, instanceFields, instanceMethods, staticMap, paramNames }
    let code = String(rawBody || '');
    const locals = new Set(scopeInfo.paramNames || []);

    // 1. try-with-resources: try (Type a = expr1; Type b = expr2) { ... }
    code = rewriteTryWithResources(code, locals);

    // 2. Enhanced for: for (Type var : iterable)
    code = code.replace(
      new RegExp(`\\bfor\\s*\\(\\s*(?:final\\s+)?(${JAVA_TYPE_RE})\\s+([A-Za-z_$]\\w*)\\s*:\\s*([^)]+)\\)`, 'g'),
      (_, _type, vName, expr) => {
        locals.add(vName);
        return `for (let ${vName} of __iter(${expr}))`;
      }
    );

    // 3. Classic for-init declaration: for (int i = 0; ...)
    code = code.replace(
      new RegExp(`\\bfor\\s*\\(\\s*(?:final\\s+)?(${JAVA_TYPE_RE})\\s+([A-Za-z_$]\\w*)\\s*=`, 'g'),
      (_, _type, vName) => {
        locals.add(vName);
        return `for (let ${vName} =`;
      }
    );

    // 4. catch (SomeException e) -> catch (e)
    code = code.replace(/\bcatch\s*\(\s*[A-Za-z0-9_$.|\s]+\s+([A-Za-z_$]\w*)\s*\)/g, (_, eName) => {
      locals.add(eName);
      return `catch (${eName})`;
    });

    // 5. Local variable declarations with optional initializer
    // Handle array initializer `int[] a = {1, 2, 3};`
    code = code.replace(
      new RegExp(`\\b(?:final\\s+)?(${JAVA_TYPE_RE})\\s+([A-Za-z_$]\\w*)\\s*=\\s*\\{([^;{}]*)\\}\\s*;`, 'g'),
      (_, typeStr, vName, items) => {
        if (/^(?:return|throw|new|case|else)$/.test(typeStr)) return _;
        locals.add(vName);
        return `let ${vName} = [${items}];`;
      }
    );

    // Handle multi-var or single-var typed declarations like `int low = 0, high = array.length - 1;`
    code = code.replace(
      new RegExp(`(?<=^|[;{}])(\\s*)(?:final\\s+)?(${JAVA_TYPE_RE})\\s+([A-Za-z_$]\\w*(?:\\s*(?:=\\s*[^;]+)?|\\s*,[^;]+))\\s*;`, 'gm'),
      (full, ws, typeStr, declPart) => {
        if (/^(?:return|throw|new|case|else|break|continue|super|this|let|const|var)$/.test(typeStr.trim())) return full;
        const isIntScalar = /^(?:byte|short|int|long)$/.test(typeStr.trim());
        const parts = splitTopLevelComma(declPart);
        const rewritten = parts.map((p) => {
          const eqIdx = p.indexOf('=');
          if (eqIdx >= 0) {
            const vName = p.slice(0, eqIdx).trim().replace(/\[\s*\]/g, '');
            let rhs = p.slice(eqIdx + 1).trim();
            locals.add(vName);
            if (isIntScalar && /\//.test(rhs)) {
              rhs = `Math.trunc(${rhs})`;
            }
            return `${vName} = ${rhs}`;
          } else {
            const vName = p.trim().replace(/\[\s*\]/g, '');
            locals.add(vName);
            return `${vName} = ${defaultValueForType(typeStr)}`;
          }
        });
        return `${ws}let ${rewritten.join(', ')};`;
      }
    );

    // 6. Array creation: new int[]{1, 2} / new int[r][c] / new int[n]
    code = code.replace(/\bnew\s+[A-Za-z_$][\w.<>]*\s*\[\s*\]\s*\{([^}]*)\}/g, '[$1]');
    code = code.replace(/\bnew\s+[A-Za-z_$][\w.<>]*\s*\[([^\]]+)\]\s*\[([^\]]+)\]/g, 'Array.from({length: ($1)}, () => new Array($2).fill(0))');
    code = code.replace(/\bnew\s+(?:byte|short|int|long|float|double)\s*\[([^\]]+)\]/g, 'new Array($1).fill(0)');
    code = code.replace(/\bnew\s+boolean\s*\[([^\]]+)\]/g, 'new Array($1).fill(false)');
    code = code.replace(/\bnew\s+[A-Za-z_$][\w.<>]*\s*\[([^\]]+)\]/g, 'new Array($1).fill(null)');

    // 7. Generic diamond removal: new Vector<Device>() -> new Vector()
    code = code.replace(/\bnew\s+([A-Za-z_$]\w*)\s*<[^>]*>\s*\(/g, 'new $1(');

    // 8. Primitive casts: (int) x, (double) x, (char) x -> safe JS conversions
    code = code.replace(/\(\s*(?:int|long|short|byte)\s*\)\s*([A-Za-z0-9_$.()]+)/g, 'Math.trunc($1)');
    code = code.replace(/\(\s*(?:double|float)\s*\)\s*/g, 'Number');
    // Reference downcasts: (Circle) s -> s (safe runtime check is done if needed)
    code = code.replace(/\(\s*([A-Z][A-Za-z0-9_$]*)\s*\)\s*(?=[A-Za-z_$(])/g, '');

    // 9. Numeric literal suffixes: 100L -> 100, 3.14f -> 3.14
    code = code.replace(/\b(\d+(?:\.\d+)?)[fFdDlL]\b/g, '$1');

    // 10. Java String/Collection method compatibility helpers
    code = code.replace(/\.\s*length\s*\(\s*\)/g, '.__jLen()');
    code = code.replace(/\.\s*isEmpty\s*\(\s*\)/g, '.__jIsEmpty()');
    code = code.replace(/\.\s*equals\s*\(/g, '.__jEquals(');
    code = code.replace(/\.\s*equalsIgnoreCase\s*\(/g, '.__jEqualsIgnoreCase(');
    code = code.replace(/\.\s*contains\s*\(/g, '.__jContains(');

    // 11. Alias Java variable names that collide with JS keywords (e.g., `BufferedReader in`)
    code = code.replace(/(^|[^A-Za-z0-9_$.])in\b/g, '$1__j_in');
    if (locals.has('in')) { locals.delete('in'); locals.add('__j_in'); }

    // 12. Scope bare identifiers to `this.` or `OwnerClass.`
    code = scopeBareIdentifiers(code, locals, scopeInfo);

    // 13. Inject infinite-loop protection __tick() into every loop
    code = code.replace(/(\b(?:for|while)\s*\([^)]*\)\s*\{)/g, '$1 __tick(); ');
    code = code.replace(/(\bdo\s*\{)/g, '$1 __tick(); ');

    return code;
  }

  function rewriteTryWithResources(code, locals) {
    let out = '';
    let i = 0;
    const n = code.length;
    while (i < n) {
      const m = code.slice(i).match(/^try\s*\(/);
      if (m && (i === 0 || !/[A-Za-z0-9_$]/.test(code[i - 1]))) {
        const parenStart = i + m[0].length - 1;
        let depth = 0, j = parenStart;
        for (; j < n; j++) {
          if (code[j] === '(') depth++;
          else if (code[j] === ')') { depth--; if (depth === 0) break; }
        }
        const resHeader = code.slice(parenStart + 1, j);
        // Find opening '{' after ')'
        let k = j + 1;
        while (k < n && /\s/.test(code[k])) k++;
        if (code[k] === '{') {
          const closeBrace = findMatchingBrace(code, k);
          if (closeBrace >= 0) {
            const innerBody = code.slice(k + 1, closeBrace);
            const resStmts = resHeader.split(';').map((s) => s.trim()).filter(Boolean);
            const varNames = [];
            const declJs = resStmts.map((stmt) => {
              const rm = stmt.match(new RegExp(`^(?:final\\s+)?(?:${JAVA_TYPE_RE})\\s+([A-Za-z_$]\\w*)\\s*=\\s*([\\s\\S]+)$`));
              if (rm) {
                locals.add(rm[1]);
                varNames.push(rm[1]);
                return `let ${rm[1]} = ${rm[2]};`;
              }
              return stmt + ';';
            }).join('\n');
            const closeJs = varNames.slice().reverse().map((v) => `if (${v} && typeof ${v}.close === 'function') ${v}.close();`).join(' ');
            out += `{ ${declJs} try { ${innerBody} } finally { ${closeJs} } }`;
            i = closeBrace + 1;
            continue;
          }
        }
      }
      out += code[i];
      i++;
    }
    return out;
  }

  const JS_RESERVED = new Set([
    'if', 'else', 'for', 'while', 'do', 'switch', 'case', 'default', 'break', 'continue',
    'return', 'throw', 'try', 'catch', 'finally', 'new', 'this', 'super', 'class', 'extends',
    'let', 'const', 'var', 'function', 'true', 'false', 'null', 'undefined', 'instanceof', 'of', 'in',
    'typeof', 'void', 'Math', 'System', 'Vector', 'String', 'Integer', 'Double', 'Boolean', 'Object',
    'Number', 'Array', 'BufferedReader', 'FileReader', 'DriverManager', 'IllegalArgumentException',
    'ArithmeticException', 'NullPointerException', 'RuntimeException', 'Exception', 'IOException',
    'SQLException', 'ClassCastException', '__iter', '__tick'
  ]);

  function scopeBareIdentifiers(code, locals, scopeInfo) {
    // Replace bare identifiers that belong to this instance or static class members
    return code.replace(/(^|[^A-Za-z0-9_$.])([A-Za-z_$]\w*)(?=\b)/g, (full, pre, name) => {
      if (JS_RESERVED.has(name) || locals.has(name) || name.startsWith('__LIT_')) return full;
      if (scopeInfo.staticMap && scopeInfo.staticMap.has(name)) {
        return `${pre}${scopeInfo.staticMap.get(name)}.${name}`;
      }
      if (!scopeInfo.isStatic && (
        (scopeInfo.instanceFields && scopeInfo.instanceFields.has(name)) ||
        (scopeInfo.instanceMethods && scopeInfo.instanceMethods.has(name))
      )) {
        return `${pre}this.${name}`;
      }
      return full;
    });
  }

  function compileJavaToJsModule(rawCode, mode) {
    const { masked, strings } = maskStringsAndComments(rawCode);
    let stripped = masked
      .replace(/\bpackage\s+[^;]+;/g, '')
      .replace(/\bimport\s+[^;]+;/g, '')
      .replace(/@[A-Za-z_$]\w*(?:\([^)]*\))?/g, '');

    if (mode === 'snippet') {
      const bodyJs = transformJavaStatements(stripped, {
        className: null,
        isStatic: true,
        instanceFields: new Set(),
        instanceMethods: new Set(),
        staticMap: new Map(),
        paramNames: ['url', 'user', 'password', 'sql']
      });
      return {
        js: unmaskLiterals(`return function __runSnippet(url, user, password, sql) {\n${bodyJs}\n};`, strings),
        classNames: []
      };
    }

    let classes = splitTopLevelBlocks(stripped);
    if (classes.length === 0 && mode === 'method') {
      // Student wrote bare method(s) without enclosing class
      stripped = `class __Solution {\n${stripped}\n}`;
      classes = splitTopLevelBlocks(stripped);
    }

    if (classes.length === 0) {
      throw new Error('未检测到有效的 Java 类或方法定义，请检查大括号是否成对闭合。');
    }

    // Parse all classes' members first so inheritance info is available
    const parsedMap = new Map();
    for (const cls of classes) {
      const members = splitClassMembers(cls.body, cls.name);
      parsedMap.set(cls.name, { cls, members });
    }

    // Helper to collect inherited instance fields/methods & static members
    function collectScope(clsName) {
      const instanceFields = new Set();
      const instanceMethods = new Set();
      const staticMap = new Map();
      let cur = clsName;
      const guard = new Set();
      while (cur && parsedMap.has(cur) && !guard.has(cur)) {
        guard.add(cur);
        const { cls, members } = parsedMap.get(cur);
        for (const m of members) {
          if (m.kind === 'field') {
            if (m.isStatic) { if (!staticMap.has(m.name)) staticMap.set(m.name, cur); }
            else instanceFields.add(m.name);
          } else if (m.kind === 'method' || m.kind === 'abstract_method') {
            if (m.isStatic) { if (!staticMap.has(m.name)) staticMap.set(m.name, cur); }
            else instanceMethods.add(m.name);
          }
        }
        cur = cls.superClass;
      }
      return { instanceFields, instanceMethods, staticMap };
    }

    // Emit JS classes in topological order (superclasses before subclasses)
    const emitted = new Set();
    const ordered = [];
    function visit(name) {
      if (emitted.has(name) || !parsedMap.has(name)) return;
      const { cls } = parsedMap.get(name);
      if (cls.superClass && parsedMap.has(cls.superClass)) visit(cls.superClass);
      emitted.add(name);
      ordered.push(parsedMap.get(name));
    }
    for (const c of classes) visit(c.name);

    const jsChunks = [];
    for (const { cls, members } of ordered) {
      if (cls.kind === 'interface') {
        const consts = members.filter((m) => m.kind === 'field');
        const staticDefs = consts.map((f) => `  static ${f.name} = ${f.init || '0'};`).join('\n');
        jsChunks.push(`class ${cls.name} {\n${staticDefs}\n}`);
        continue;
      }

      const scope = collectScope(cls.name);
      const instFields = members.filter((m) => m.kind === 'field' && !m.isStatic);
      const staticFields = members.filter((m) => m.kind === 'field' && m.isStatic);
      const staticBlocks = members.filter((m) => m.kind === 'static_block');
      const ctors = members.filter((m) => m.kind === 'ctor');
      const methods = members.filter((m) => m.kind === 'method');

      const initFieldLines = instFields.map((f) => {
        const initExpr = f.init
          ? transformJavaStatements(f.init, { className: cls.name, isStatic: false, ...scope, paramNames: [] })
          : defaultValueForType(f.type);
        return `    this.${f.name} = ${initExpr};`;
      }).join('\n');

      // Constructor (handle 0, 1, or overloaded constructors by dispatching on arguments.length)
      let ctorJs = '';
      const hasSuper = !!(cls.superClass && parsedMap.has(cls.superClass));
      if (ctors.length === 0) {
        ctorJs = `  constructor(...__args) {\n${hasSuper ? '    super(...__args);\n' : ''}${initFieldLines}\n  }`;
      } else if (ctors.length === 1) {
        const c = ctors[0];
        const pNames = c.params.map((p) => p.name);
        let cBody = transformJavaStatements(c.body, {
          className: cls.name,
          isStatic: false,
          ...scope,
          paramNames: pNames
        });
        if (hasSuper) {
          if (/\bsuper\s*\(/.test(cBody)) {
            cBody = cBody.replace(/(\bsuper\s*\([^)]*\)\s*;)/, `$1\n${initFieldLines}`);
          } else {
            cBody = `super();\n${initFieldLines}\n${cBody}`;
          }
        } else {
          cBody = `${initFieldLines}\n${cBody}`;
        }
        ctorJs = `  constructor(${pNames.join(', ')}) {\n${cBody}\n  }`;
      } else {
        // Simple arity-based constructor overload dispatch
        const branches = ctors.map((c) => {
          const pNames = c.params.map((p) => p.name);
          const bindParams = pNames.map((pn, idx) => `let ${pn} = __args[${idx}];`).join(' ');
          const cBody = transformJavaStatements(c.body, {
            className: cls.name,
            isStatic: false,
            ...scope,
            paramNames: pNames
          });
          return `if (__args.length === ${pNames.length}) { ${bindParams}\n${cBody}\n}`;
        }).join(' else ');
        ctorJs = `  constructor(...__args) {\n${hasSuper ? '    super();\n' : ''}${initFieldLines}\n    ${branches}\n  }`;
      }

      // Methods (group by name in case of overload)
      const methodGroups = new Map();
      for (const m of methods) {
        const key = `${m.isStatic ? 'S:' : 'I:'}${m.name}`;
        if (!methodGroups.has(key)) methodGroups.set(key, []);
        methodGroups.get(key).push(m);
      }
      const methodsJs = [...methodGroups.values()].map((group) => {
        const first = group[0];
        const prefix = first.isStatic ? 'static ' : '';
        if (group.length === 1) {
          const pNames = first.params.map((p) => p.name);
          const bodyJs = transformJavaStatements(first.body, {
            className: cls.name,
            isStatic: first.isStatic,
            ...scope,
            paramNames: pNames
          });
          return `  ${prefix}${first.name}(${pNames.join(', ')}) {\n${bodyJs}\n  }`;
        }
        const branches = group.map((m) => {
          const pNames = m.params.map((p) => p.name);
          const bindParams = pNames.map((pn, idx) => `let ${pn} = __args[${idx}];`).join(' ');
          const bodyJs = transformJavaStatements(m.body, {
            className: cls.name,
            isStatic: m.isStatic,
            ...scope,
            paramNames: pNames
          });
          return `if (__args.length === ${pNames.length}) { ${bindParams}\n${bodyJs}\n}`;
        }).join(' else ');
        return `  ${prefix}${first.name}(...__args) {\n    ${branches}\n  }`;
      }).join('\n');

      const staticFieldLines = staticFields.map((f) => {
        const initExpr = f.init
          ? transformJavaStatements(f.init, { className: cls.name, isStatic: true, ...scope, paramNames: [] })
          : defaultValueForType(f.type);
        return `  static ${f.name} = ${initExpr};`;
      }).join('\n');

      const staticBlockLines = staticBlocks.map((sb) => {
        const sbJs = transformJavaStatements(sb.body, {
          className: cls.name,
          isStatic: true,
          ...scope,
          paramNames: []
        });
        return `  static {\n${sbJs}\n  }`;
      }).join('\n');

      const extClause = hasSuper ? ` extends ${cls.superClass}` : '';
      jsChunks.push(
        `class ${cls.name}${extClause} {\n${staticFieldLines}\n${staticBlockLines}\n${ctorJs}\n${methodsJs}\n}`
      );
    }

    const exportObj = ordered.map((o) => o.cls.name).join(', ');
    const fullJs = unmaskLiterals(`${jsChunks.join('\n\n')}\nreturn { ${exportObj} };`, strings);
    return { js: fullJs, classNames: ordered.map((o) => o.cls.name) };
  }

  function createJavaSandbox(virtualFiles = {}, virtualSqlRows = []) {
    const outLines = [];
    let curLine = '';
    let ticks = 0;
    const MAX_TICKS = 50000;

    function __tick() {
      ticks++;
      if (ticks > MAX_TICKS) {
        throw new Error('检测到疑似死循环（循环超过 50,000 步），请检查循环条件与变量更新语句！');
      }
    }

    function __iter(x) {
      if (x == null) throw new NullPointerException('尝试遍历 null 数组或集合');
      if (Array.isArray(x)) return x;
      if (x instanceof Vector) return x._items;
      if (typeof x[Symbol.iterator] === 'function') return x;
      throw new Error('该对象不可迭代');
    }

    class JavaException extends Error {
      constructor(msg = '') {
        super(msg);
        this.name = this.constructor.name;
      }
    }
    class RuntimeException extends JavaException {}
    class IllegalArgumentException extends RuntimeException {}
    class ArithmeticException extends RuntimeException {}
    class NullPointerException extends RuntimeException {}
    class ClassCastException extends RuntimeException {}
    class IOException extends JavaException {}
    class SQLException extends JavaException {}

    class Vector {
      constructor() { this._items = []; }
      add(v) { this._items.push(v); return true; }
      get(i) {
        if (i < 0 || i >= this._items.length) throw new RuntimeException(`Vector 下标越界: ${i}`);
        return this._items[i];
      }
      set(i, v) {
        if (i < 0 || i >= this._items.length) throw new RuntimeException(`Vector 下标越界: ${i}`);
        const old = this._items[i];
        this._items[i] = v;
        return old;
      }
      remove(arg) {
        if (typeof arg === 'number') {
          if (arg < 0 || arg >= this._items.length) throw new RuntimeException(`Vector 下标越界: ${arg}`);
          return this._items.splice(arg, 1)[0];
        }
        const idx = this._items.indexOf(arg);
        if (idx >= 0) { this._items.splice(idx, 1); return true; }
        return false;
      }
      size() { return this._items.length; }
      isEmpty() { return this._items.length === 0; }
      __jIsEmpty() { return this._items.length === 0; }
      __jContains(x) { return this._items.includes(x); }
      contains(x) { return this._items.includes(x); }
      toString() { return `[${this._items.join(', ')}]`; }
    }

    class FileReader {
      constructor(filename) {
        this.filename = filename;
        if (!(filename in virtualFiles)) {
          throw new IOException(`虚拟文件系统找不到文件: ${filename}`);
        }
        this.content = String(virtualFiles[filename]);
      }
      close() {}
    }

    class BufferedReader {
      constructor(reader) {
        if (!(reader instanceof FileReader)) {
          throw new IOException('BufferedReader 需要包装 FileReader 对象');
        }
        this._lines = reader.content.split('\n');
        this._pos = 0;
        this._closed = false;
      }
      readLine() {
        if (this._closed) throw new IOException('流已关闭，不能继续读取');
        if (this._pos >= this._lines.length) return null;
        return this._lines[this._pos++];
      }
      close() { this._closed = true; }
    }

    class ResultSet {
      constructor(rows) {
        this._rows = rows;
        this._cursor = -1; // Before first row!
        this._closed = false;
      }
      next() {
        if (this._closed) throw new SQLException('ResultSet 已关闭');
        this._cursor++;
        return this._cursor < this._rows.length;
      }
      _curRow() {
        if (this._cursor < 0) throw new SQLException('ResultSet 游标位于第一行之前，请先调用 rs.next()！');
        if (this._cursor >= this._rows.length) throw new SQLException('ResultSet 游标已超过最后一行');
        return this._rows[this._cursor];
      }
      getInt(col) {
        const row = this._curRow();
        return Number(typeof col === 'number' ? Object.values(row)[col - 1] : row[col]);
      }
      getString(col) {
        const row = this._curRow();
        return String(typeof col === 'number' ? Object.values(row)[col - 1] : row[col]);
      }
      close() { this._closed = true; }
    }

    class Statement {
      constructor() { this._closed = false; }
      executeQuery(sql) {
        if (this._closed) throw new SQLException('Statement 已关闭');
        if (!sql || !/select/i.test(String(sql))) throw new SQLException('需要传入有效的 SELECT SQL 语句');
        return new ResultSet(virtualSqlRows);
      }
      close() { this._closed = true; }
    }

    class Connection {
      constructor() { this._closed = false; }
      createStatement() {
        if (this._closed) throw new SQLException('Connection 已关闭');
        return new Statement();
      }
      close() { this._closed = true; }
    }

    const DriverManager = {
      getConnection(url, user, password) {
        if (!url) throw new SQLException('JDBC URL 不能为空');
        return new Connection();
      }
    };

    const System = {
      out: {
        print(val = '') {
          curLine += String(val);
        },
        println(val = '') {
          outLines.push(curLine + String(val));
          curLine = '';
        }
      }
    };

    const Integer = {
      parseInt(s) {
        const v = Number.parseInt(String(s), 10);
        if (Number.isNaN(v) || !/^\s*[+-]?\d+\s*$/.test(String(s))) throw new RuntimeException('NumberFormatException');
        return v;
      },
      valueOf(v) { return typeof v === 'string' ? Integer.parseInt(v) : Math.trunc(Number(v)); },
      MAX_VALUE: 2147483647,
      MIN_VALUE: -2147483648
    };

    const Double = {
      parseDouble(s) { return Number.parseFloat(String(s)); },
      valueOf(v) { return Number(v); }
    };

    // Attach non-enumerable Java String shims safely once
    if (!String.prototype.__jLen) {
      Object.defineProperties(String.prototype, {
        __jLen: { value() { return this.length; }, configurable: true },
        __jIsEmpty: { value() { return this.length === 0; }, configurable: true },
        __jEquals: { value(o) { return this.valueOf() === o; }, configurable: true },
        __jEqualsIgnoreCase: { value(o) { return typeof o === 'string' && this.toLowerCase() === o.toLowerCase(); }, configurable: true },
        __jContains: { value(s) { return this.includes(String(s)); }, configurable: true }
      });
    }

    function flushStdout() {
      const all = outLines.slice();
      if (curLine.length > 0) all.push(curLine);
      return all.join('\n');
    }

    function clearStdout() {
      outLines.length = 0;
      curLine = '';
    }

    return {
      env: {
        System, Vector, FileReader, BufferedReader, DriverManager, Connection, Statement, ResultSet,
        Integer, Double, IllegalArgumentException, ArithmeticException, NullPointerException,
        ClassCastException, RuntimeException, Exception: JavaException, IOException, SQLException,
        __iter, __tick
      },
      flushStdout,
      clearStdout
    };
  }

  function findMethodAcrossExports(exportsObj, methodName) {
    for (const cls of Object.values(exportsObj)) {
      if (cls && typeof cls[methodName] === 'function') {
        return cls[methodName].bind(cls);
      }
    }
    return null;
  }

  function approxEq(a, b, eps = 1e-6) {
    return typeof a === 'number' && typeof b === 'number' && Math.abs(a - b) <= eps;
  }

  function expectThrows(fn, expectedErrName) {
    try {
      fn();
      return { threw: false, errName: null, msg: '未抛出异常' };
    } catch (e) {
      const name = (e && e.name) || 'Error';
      return { threw: true, errName: name, matched: !expectedErrName || name === expectedErrName, msg: `${name}: ${e.message}` };
    }
  }

  // =========================================================================
  // 4. AUTOMATED TEST SUITES FOR ALL 22 SUBJECTIVE DESIGN QUESTIONS
  // =========================================================================
  const TEST_SUITES = {
    'L01-EX-14': {
      mode: 'main',
      maxPts: 10,
      ruleChecks: [
        { test: (m) => /\bpublic\s+static\s+void\s+main\s*\(/.test(m), title: '检查 main 方法头', detail: '标准入口应写作 public static void main(String[] args)', fixHint: '补齐 public static void main(String[] args)' }
      ],
      run(exportsObj, rt) {
        const cls = exportsObj.WelcomeCard || Object.values(exportsObj)[0];
        if (!cls || typeof cls.main !== 'function') throw new Error('未找到 WelcomeCard.main(String[] args) 方法');
        rt.clearStdout();
        cls.main([]);
        const lines = rt.flushStdout().trim().split('\n').map((s) => s.trim());
        return [
          { name: '第 1 行输出校验', input: 'WelcomeCard.main()', expected: 'Java Ready', actual: lines[0] || '(空)', passed: lines[0] === 'Java Ready' },
          { name: '第 2 行输出校验', input: 'WelcomeCard.main()', expected: 'JDK->JRE->JVM', actual: lines[1] || '(空)', passed: lines[1] === 'JDK->JRE->JVM' },
          { name: '输出总行数校验', input: '总行数', expected: '2 行', actual: `${lines.filter(Boolean).length} 行`, passed: lines.length === 2 }
        ];
      },
      cloudDriver(userCode) {
        return `${userCode}\n`;
      }
    },

    'L01-EX-15': {
      mode: 'main',
      maxPts: 20,
      run(exportsObj, rt) {
        const fn = findMethodAcrossExports(exportsObj, 'formatStage');
        if (!fn) throw new Error('未找到静态方法 formatStage(String, int)');
        const r1 = fn('App.java', 2);
        const r2 = fn(null, 2);
        const r3 = fn('App.txt', 2);
        const r4 = fn('App.java', 0);
        const cls = exportsObj.BuildReport || Object.values(exportsObj)[0];
        rt.clearStdout();
        if (cls && typeof cls.main === 'function') cls.main([]);
        const out = rt.flushStdout().trim();
        return [
          { name: '正常源文件格式', input: 'formatStage("App.java", 2)', expected: 'javac App.java -> 2 class files', actual: String(r1), passed: r1 === 'javac App.java -> 2 class files' },
          { name: 'null 防御校验', input: 'formatStage(null, 2)', expected: 'Invalid source', actual: String(r2), passed: r2 === 'Invalid source' },
          { name: '非 .java 后缀拦截', input: 'formatStage("App.txt", 2)', expected: 'Invalid source', actual: String(r3), passed: r3 === 'Invalid source' },
          { name: 'classCount <= 0 拦截', input: 'formatStage("App.java", 0)', expected: 'Invalid source', actual: String(r4), passed: r4 === 'Invalid source' },
          { name: 'main 控制台输出', input: 'BuildReport.main()', expected: 'javac App.java -> 2 class files', actual: out || '(空)', passed: out === 'javac App.java -> 2 class files' }
        ];
      }
    },

    'L02-EX-14': {
      mode: 'method',
      maxPts: 15,
      run(exportsObj) {
        const fn = findMethodAcrossExports(exportsObj, 'countEven');
        if (!fn) throw new Error('未找到方法 countEven(int[] nums)');
        const cases = [
          { name: '题目样例（含负偶数与0）', input: '{-4, 3, 0, 7, 8}', arg: [-4, 3, 0, 7, 8], exp: 3 },
          { name: '空数组边界', input: '{}', arg: [], exp: 0 },
          { name: '全奇数数组', input: '{1, -3, 5, 9}', arg: [1, -3, 5, 9], exp: 0 },
          { name: 'null 防御边界', input: 'null', arg: null, exp: 0 }
        ];
        return cases.map((c) => {
          const act = fn(c.arg);
          return { name: c.name, input: c.input, expected: String(c.exp), actual: String(act), passed: act === c.exp };
        });
      }
    },

    'L02-EX-15': {
      mode: 'method',
      maxPts: 20,
      run(exportsObj) {
        const fn = findMethodAcrossExports(exportsObj, 'sumRowMax');
        if (!fn) throw new Error('未找到方法 sumRowMax(int[][] matrix)');
        const cases = [
          { name: '含全负行与空行样例', input: '{{-5, -2}, {}, {4, 9, 1}}', arg: [[-5, -2], [], [4, 9, 1]], exp: 7 },
          { name: '全负数二维数组', input: '{{-9, -3, -5}, {-10, -1}}', arg: [[-9, -3, -5], [-10, -1]], exp: -4 },
          { name: '含 null 行与空矩阵', input: '{null, {}, {6}}', arg: [null, [], [6]], exp: 6 },
          { name: 'matrix 为 null', input: 'null', arg: null, exp: 0 }
        ];
        return cases.map((c) => {
          const act = fn(c.arg);
          return { name: c.name, input: c.input, expected: String(c.exp), actual: String(act), passed: act === c.exp };
        });
      }
    },

    'L03-08': {
      mode: 'classes',
      maxPts: 15,
      ruleChecks: [
        { test: (m) => /\bprivate\s+int\s+target\b/.test(m), title: '封装规范提醒', detail: '建议将字段 target 声明为 private int target;', fixHint: '添加 private 修饰符保护字段' }
      ],
      run(exportsObj) {
        const Cls = exportsObj.Thermostat;
        if (!Cls) throw new Error('未找到类 Thermostat');
        const t = new Cls(22);
        const r1 = t.getTarget();
        t.setTarget(30);
        const r2 = t.getTarget();
        const errHigh = expectThrows(() => t.setTarget(31), 'IllegalArgumentException');
        const afterErr = t.getTarget();
        const errCtor = expectThrows(() => new Cls(15), 'IllegalArgumentException');
        return [
          { name: '合法构造初始化', input: 'new Thermostat(22).getTarget()', expected: '22', actual: String(r1), passed: r1 === 22 },
          { name: '边界值 30 修改成功', input: 'setTarget(30)', expected: '30', actual: String(r2), passed: r2 === 30 },
          { name: '非法高温 31 抛异常且保留原值', input: 'setTarget(31)', expected: '抛 IllegalArgumentException 且维持 30', actual: `${errHigh.msg}, 余额/温度=${afterErr}`, passed: errHigh.matched && afterErr === 30 },
          { name: '构造传入非法低温 15 抛异常', input: 'new Thermostat(15)', expected: '抛 IllegalArgumentException', actual: errCtor.msg, passed: errCtor.matched }
        ];
      }
    },

    'L03-EX-14': {
      mode: 'classes',
      maxPts: 15,
      run(exportsObj) {
        const Cls = exportsObj.Rectangle;
        if (!Cls) throw new Error('未找到类 Rectangle');
        const r1 = new Cls(3.0, 4.0);
        const r2 = new Cls(2.5, 6.0);
        return [
          { name: '3×4 面积计算', input: 'new Rectangle(3, 4).area()', expected: '12', actual: String(r1.area()), passed: approxEq(r1.area(), 12) },
          { name: '3×4 周长计算', input: 'new Rectangle(3, 4).perimeter()', expected: '14', actual: String(r1.perimeter()), passed: approxEq(r1.perimeter(), 14) },
          { name: '小数宽高 2.5×6 面积', input: 'new Rectangle(2.5, 6).area()', expected: '15', actual: String(r2.area()), passed: approxEq(r2.area(), 15) },
          { name: '小数宽高 2.5×6 周长', input: 'new Rectangle(2.5, 6).perimeter()', expected: '17', actual: String(r2.perimeter()), passed: approxEq(r2.perimeter(), 17) }
        ];
      }
    },

    'L03-EX-15': {
      mode: 'classes',
      maxPts: 20,
      run(exportsObj) {
        const Cls = exportsObj.BankCard;
        if (!Cls) throw new Error('未找到类 BankCard');
        const c = new Cls('Alice', 100);
        c.deposit(50);
        c.withdraw(40);
        const bal = c.getBalance();
        const e1 = expectThrows(() => new Cls('Bob', -10), 'IllegalArgumentException');
        const e2 = expectThrows(() => c.deposit(0), 'IllegalArgumentException');
        const e3 = expectThrows(() => c.withdraw(200), 'IllegalArgumentException');
        const afterFail = c.getBalance();
        return [
          { name: '正常存取款与持卡人', input: 'init 100 -> +50 -> -40', expected: 'Alice / 110', actual: `${c.getOwner()} / ${bal}`, passed: c.getOwner() === 'Alice' && approxEq(bal, 110) },
          { name: '负初始余额抛异常', input: 'new BankCard("Bob", -10)', expected: '抛 IllegalArgumentException', actual: e1.msg, passed: e1.matched },
          { name: '存款 <= 0 抛异常', input: 'deposit(0)', expected: '抛 IllegalArgumentException', actual: e2.msg, passed: e2.matched },
          { name: '超额取款抛异常且余额不变', input: 'withdraw(200)', expected: '抛异常且维持 110', actual: `${e3.msg}, balance=${afterFail}`, passed: e3.matched && approxEq(afterFail, 110) }
        ];
      }
    },

    'L04-EX-14': {
      mode: 'classes',
      maxPts: 15,
      ruleChecks: [
        { test: (m) => /\bstatic\s+int\b/.test(m), title: '应使用 static 计数器', detail: '全系统累计发出的门票总数应声明为 static 字段。', fixHint: '声明 private static int totalIssued = 0;' },
        { test: (m) => /\bfinal\s+int\s+id\b/.test(m), title: '应使用 final 修饰编号', detail: '每张门票的唯一编号不可修改，应使用 private final int id;', fixHint: '给 id 字段加上 final' }
      ],
      run(exportsObj) {
        const Cls = exportsObj.Ticket;
        if (!Cls) throw new Error('未找到类 Ticket');
        const t1 = new Cls();
        const t2 = new Cls();
        const t3 = new Cls();
        return [
          { name: '连续发 3 张票编号自增', input: 't1, t2, t3 getId()', expected: '1, 2, 3', actual: `${t1.getId()}, ${t2.getId()}, ${t3.getId()}`, passed: t1.getId() === 1 && t2.getId() === 2 && t3.getId() === 3 },
          { name: '静态总数统计正确', input: 'Ticket.getTotalIssued()', expected: '3', actual: String(Cls.getTotalIssued()), passed: Cls.getTotalIssued() === 3 }
        ];
      }
    },

    'L04-EX-15': {
      mode: 'classes',
      maxPts: 20,
      ruleChecks: [
        { test: (m) => /\babstract\s+class\s+DiscountRule\b/.test(m), title: '缺少 abstract class DiscountRule', detail: 'DiscountRule 必须声明为抽象类。', fixHint: '写作 abstract class DiscountRule' },
        { test: (m) => /\bfinal\s+double\s+safeApply\b/.test(m), title: 'safeApply 应使用 final 修饰', detail: '题目要求禁止子类重写 safeApply。', fixHint: '写作 public final double safeApply(double price)' }
      ],
      run(exportsObj) {
        const Base = exportsObj.DiscountRule;
        const Sub = exportsObj.PercentRule;
        if (!Base || !Sub) throw new Error('未找到 DiscountRule 或 PercentRule 类');
        const rule = new Sub('VIP8', 0.2);
        const r1 = rule.apply(100);
        const r2 = rule.safeApply(0.005);
        const eName = expectThrows(() => new Sub('', 0.2), 'IllegalArgumentException');
        const eRate = expectThrows(() => new Sub('Bad', 1.0), 'IllegalArgumentException');
        return [
          { name: '静态常量 MIN_PRICE', input: 'DiscountRule.MIN_PRICE', expected: '0.01', actual: String(Base.MIN_PRICE), passed: approxEq(Base.MIN_PRICE, 0.01) },
          { name: '8 折正常计算', input: 'rule.apply(100)', expected: '80', actual: String(r1), passed: approxEq(r1, 80) },
          { name: 'safeApply 触发最低价保底', input: 'rule.safeApply(0.005)', expected: '0.01', actual: String(r2), passed: approxEq(r2, 0.01) },
          { name: '空规则名拦截', input: 'new PercentRule("", 0.2)', expected: '抛 IllegalArgumentException', actual: eName.msg, passed: eName.matched },
          { name: '非法折扣率拦截', input: 'new PercentRule("Bad", 1.0)', expected: '抛 IllegalArgumentException', actual: eRate.msg, passed: eRate.matched }
        ];
      }
    },

    'L05-EX-14': {
      mode: 'classes',
      maxPts: 15,
      ruleChecks: [
        { test: (m) => /\bsuper\s*\(/.test(m), title: '子类应调用 super(...)', detail: 'Manager 构造方法首行应调用 super(name, baseSalary)。', fixHint: '在 Manager 构造方法首行加 super(name, baseSalary);' },
        { test: (m) => /\bsuper\.calcPay\s*\(\)/.test(m), title: '建议用 super.calcPay() 复用父类', detail: '题目要求通过 super.calcPay() + bonus 计算薪资。', fixHint: '写作 return super.calcPay() + bonus;' }
      ],
      run(exportsObj) {
        const Emp = exportsObj.Employee;
        const Mgr = exportsObj.Manager;
        if (!Emp || !Mgr) throw new Error('未找到 Employee 或 Manager 类');
        const e = new Emp('Tom', 6000);
        const m = new Mgr('Ada', 8000, 2500);
        return [
          { name: 'Employee 基础薪资', input: 'new Employee("Tom", 6000)', expected: 'Tom / 6000', actual: `${e.getName()} / ${e.calcPay()}`, passed: e.getName() === 'Tom' && approxEq(e.calcPay(), 6000) },
          { name: 'Manager 继承关系 instanceof', input: 'm instanceof Employee', expected: 'true', actual: String(m instanceof Emp), passed: m instanceof Emp },
          { name: 'Manager 重写薪资（底薪+奖金）', input: 'new Manager("Ada", 8000, 2500).calcPay()', expected: '10500', actual: String(m.calcPay()), passed: approxEq(m.calcPay(), 10500) }
        ];
      }
    },

    'L05-EX-15': {
      mode: 'classes',
      maxPts: 20,
      ruleChecks: [
        { test: (m) => /\bsuper\.summary\s*\(\)/.test(m), title: '应复用 super.summary()', detail: 'EBook.summary() 需通过 super.summary() 复用父类格式。', fixHint: '写作 return super.summary() + "(" + fileSizeMB + "MB)";' }
      ],
      run(exportsObj) {
        const Book = exportsObj.Book;
        const EBook = exportsObj.EBook;
        if (!Book || !EBook) throw new Error('未找到 Book 或 EBook 类');
        const b = new Book('Java', 50);
        const eb = new EBook('Java', 50, 12.5);
        const e1 = expectThrows(() => new Book('Bad', -1), 'IllegalArgumentException');
        const e2 = expectThrows(() => new EBook('Bad', 10, 0), 'IllegalArgumentException');
        const e3 = expectThrows(() => eb.discountedPrice(1.2), 'IllegalArgumentException');
        return [
          { name: 'Book.summary() 输出', input: 'new Book("Java", 50).summary()', expected: 'Java:50', actual: String(b.summary()), passed: b.summary() === 'Java:50' || b.summary() === 'Java:50.0' },
          { name: 'EBook.summary() 复用 super', input: 'new EBook("Java", 50, 12.5).summary()', expected: 'Java:50(12.5MB)', actual: String(eb.summary()), passed: eb.summary() === 'Java:50(12.5MB)' || eb.summary() === 'Java:50.0(12.5MB)' },
          { name: 'EBook 折后价计算', input: 'eb.discountedPrice(0.2)', expected: '40', actual: String(eb.discountedPrice(0.2)), passed: approxEq(eb.discountedPrice(0.2), 40) },
          { name: '负价格/非法大小/非法折扣拦截', input: 'price=-1 / size=0 / rate=1.2', expected: '均抛 IllegalArgumentException', actual: `${e1.matched}, ${e2.matched}, ${e3.matched}`, passed: e1.matched && e2.matched && e3.matched }
        ];
      }
    },

    'L06-EX-14': {
      mode: 'classes',
      maxPts: 15,
      ruleChecks: [
        { test: (m) => /\binterface\s+Printable\b/.test(m), title: '缺少 interface Printable', detail: '请先定义接口 Printable。', fixHint: '写作 interface Printable { String format(); }' },
        { test: (m) => /\bimplements\s+Printable\b/.test(m), title: '缺少 implements Printable', detail: '两个实现类需声明 implements Printable。', fixHint: '在类声明中加上 implements Printable' }
      ],
      run(exportsObj) {
        const P = exportsObj.PlainText;
        const B = exportsObj.BracketText;
        if (!P || !B) throw new Error('未找到 PlainText 或 BracketText 类');
        const p = new P('Java');
        const b = new B('Java');
        return [
          { name: 'PlainText.format()', input: 'new PlainText("Java").format()', expected: 'Java', actual: String(p.format()), passed: p.format() === 'Java' },
          { name: 'BracketText.format()', input: 'new BracketText("Java").format()', expected: '[Java]', actual: String(b.format()), passed: b.format() === '[Java]' }
        ];
      }
    },

    'L06-EX-15': {
      mode: 'classes',
      maxPts: 25,
      ruleChecks: [
        { test: (m) => /\binterface\s+FareCalculable\b/.test(m), title: '缺少接口 FareCalculable', detail: '应定义 interface FareCalculable。', fixHint: '写作 interface FareCalculable { double calcFare(); }' },
        { test: (m) => /\babstract\s+class\s+Ride\b/.test(m), title: '缺少抽象父类 Ride', detail: '应定义 abstract class Ride implements FareCalculable。', fixHint: '声明 abstract class Ride implements FareCalculable' },
        { test: (m) => /\binstanceof\s+SubwayRide\b/.test(m), title: '应使用 instanceof SubwayRide', detail: 'countSubways 需通过 instanceof SubwayRide 区分地铁行程。', fixHint: '使用 if (r instanceof SubwayRide) count++;' }
      ],
      run(exportsObj, rt) {
        const { BusRide, SubwayRide, TransitDemo } = exportsObj;
        if (!BusRide || !SubwayRide || !TransitDemo) throw new Error('缺少 BusRide、SubwayRide 或 TransitDemo 类');
        const list = new rt.env.Vector();
        list.add(new BusRide(4));    // 2 + 0.5*4 = 4.0
        list.add(new SubwayRide(5)); // 3 + 1.0*5 = 8.0
        list.add(new SubwayRide(2)); // 3 + 1.0*2 = 5.0
        const tot = TransitDemo.totalFare(list);
        const subCnt = TransitDemo.countSubways(list);
        const errStops = expectThrows(() => new BusRide(0), 'IllegalArgumentException');
        return [
          { name: 'BusRide(4) 计费', input: 'new BusRide(4).calcFare()', expected: '4', actual: String(new BusRide(4).calcFare()), passed: approxEq(new BusRide(4).calcFare(), 4) },
          { name: 'SubwayRide(5) 计费', input: 'new SubwayRide(5).calcFare()', expected: '8', actual: String(new SubwayRide(5).calcFare()), passed: approxEq(new SubwayRide(5).calcFare(), 8) },
          { name: '多态汇总 totalFare', input: 'Bus(4)+Subway(5)+Subway(2)', expected: '17', actual: String(tot), passed: approxEq(tot, 17) },
          { name: 'instanceof 统计地铁次数', input: 'countSubways(rides)', expected: '2', actual: String(subCnt), passed: subCnt === 2 },
          { name: 'stops <= 0 抛异常', input: 'new BusRide(0)', expected: '抛 IllegalArgumentException', actual: errStops.msg, passed: errStops.matched }
        ];
      }
    },

    'L07-11': {
      mode: 'method',
      maxPts: 15,
      run(exportsObj, rt) {
        const fn = findMethodAcrossExports(exportsObj, 'countNonEmpty');
        if (!fn) throw new Error('未找到方法 countNonEmpty(Vector<String> items)');
        const v1 = new rt.env.Vector();
        v1.add('Java'); v1.add(''); v1.add(null); v1.add(' '); v1.add('NCUT');
        const vEmpty = new rt.env.Vector();
        return [
          { name: '混合 null/空串/空格/正常串', input: '["Java", "", null, " ", "NCUT"]', expected: '3', actual: String(fn(v1)), passed: fn(v1) === 3 },
          { name: '空 Vector', input: '[]', expected: '0', actual: String(fn(vEmpty)), passed: fn(vEmpty) === 0 },
          { name: 'items 本身为 null', input: 'null', expected: '0', actual: String(fn(null)), passed: fn(null) === 0 }
        ];
      }
    },

    'L08-09': {
      mode: 'method',
      maxPts: 15,
      run(exportsObj) {
        const fn = findMethodAcrossExports(exportsObj, 'binarySearch');
        if (!fn) throw new Error('未找到方法 binarySearch(int[] array, int key)');
        const arr = [1, 3, 5, 7, 9, 11, 15];
        return [
          { name: '命中中间偏右元素', input: 'key=11', expected: '5', actual: String(fn(arr, 11)), passed: fn(arr, 11) === 5 },
          { name: '命中首元素（边界 low==high）', input: 'key=1', expected: '0', actual: String(fn(arr, 1)), passed: fn(arr, 1) === 0 },
          { name: '命中尾元素', input: 'key=15', expected: '6', actual: String(fn(arr, 15)), passed: fn(arr, 15) === 6 },
          { name: '未命中返回 -1', input: 'key=8', expected: '-1', actual: String(fn(arr, 8)), passed: fn(arr, 8) === -1 }
        ];
      }
    },

    'L10-09': {
      mode: 'main',
      maxPts: 15,
      virtualFiles: { 'cities.txt': 'Beijing\n\nShanghai\n\nNanjing' },
      ruleChecks: [
        { test: (m) => /\bBufferedReader\b/.test(m) && /\bFileReader\b/.test(m), title: '应使用 BufferedReader(new FileReader(...))', detail: '题目要求使用 BufferedReader 包装 FileReader 按行读取。', fixHint: '写作 new BufferedReader(new FileReader("cities.txt"))' },
        { test: (m) => /readLine\s*\(\s*\)\s*\)\s*!=\s*null/.test(m), title: '检查 EOF 判断条件', detail: '逐行读取应判断是否 != null（而非 !=""）。', fixHint: '写作 while ((line = in.readLine()) != null)' }
      ],
      run(exportsObj, rt) {
        const cls = exportsObj.CountLines || Object.values(exportsObj)[0];
        if (!cls || typeof cls.main !== 'function') throw new Error('未找到 CountLines.main 方法');
        rt.clearStdout();
        cls.main([]);
        const out = rt.flushStdout().trim();
        return [
          { name: '虚拟 cities.txt（3 非空行 + 2 空行）', input: 'Beijing / "" / Shanghai / "" / Nanjing', expected: '3', actual: out || '(空)', passed: out === '3' }
        ];
      }
    },

    'L12-08': {
      mode: 'snippet',
      maxPts: 15,
      virtualSqlRows: [{ id: 1, name: '校园网' }, { id: 2, name: '图书馆' }],
      ruleChecks: [
        { test: (m) => /DriverManager\.getConnection/.test(m), title: '缺少 DriverManager.getConnection', detail: 'JDBC 必须通过 DriverManager.getConnection 获取连接。', fixHint: '调用 DriverManager.getConnection(url, user, password)' },
        { test: (m) => /\.executeQuery\s*\(/.test(m), title: '缺少 executeQuery(sql)', detail: '执行 SELECT 查询应调用 stmt.executeQuery(sql)。', fixHint: '调用 stmt.executeQuery(sql)' },
        { test: (m) => /while\s*\(\s*[A-Za-z_$]\w*\.next\s*\(\s*\)\s*\)/.test(m), title: '缺少 while (rs.next()) 推进游标', detail: 'ResultSet 游标初始在第一行之前，必须先调 rs.next()。', fixHint: '用 while (rs.next()) 循环读取每一行' }
      ],
      run(runSnippet, rt) {
        rt.clearStdout();
        runSnippet('jdbc:mysql://localhost:3306/campus', 'root', '123456', 'SELECT id, name FROM websites ORDER BY id');
        const lines = rt.flushStdout().trim().split('\n').map((s) => s.trim()).filter(Boolean);
        return [
          { name: '游标推进读取第 1 行', input: 'Row 1: (1, 校园网)', expected: '包含 1 和 校园网', actual: lines[0] || '(空)', passed: !!(lines[0] && lines[0].includes('1') && lines[0].includes('校园网')) },
          { name: '游标推进读取第 2 行', input: 'Row 2: (2, 图书馆)', expected: '包含 2 和 图书馆', actual: lines[1] || '(空)', passed: !!(lines[1] && lines[1].includes('2') && lines[1].includes('图书馆')) }
        ];
      }
    },

    'REV-11': {
      mode: 'method',
      maxPts: 15,
      run(exportsObj) {
        const fn = findMethodAcrossExports(exportsObj, 'countAtMost');
        if (!fn) throw new Error('未找到方法 countAtMost(int[] readings, int limit)');
        return [
          { name: '题目样例（含等于上限 4）', input: '{2, 4, 5}, limit=4', expected: '2', actual: String(fn([2, 4, 5], 4)), passed: fn([2, 4, 5], 4) === 2 },
          { name: '全部超过上限', input: '{10, 20}, limit=5', expected: '0', actual: String(fn([10, 20], 5)), passed: fn([10, 20], 5) === 0 },
          { name: '空数组边界', input: '{}, limit=4', expected: '0', actual: String(fn([], 4)), passed: fn([], 4) === 0 }
        ];
      }
    },

    'REV-12': {
      mode: 'classes',
      maxPts: 15,
      ruleChecks: [
        { test: (m) => /\bprivate\s+double\s+balance\b/.test(m), title: '字段 balance 应声明为 private', detail: '封装要求隐藏余额字段。', fixHint: '写作 private double balance;' }
      ],
      run(exportsObj) {
        const Cls = exportsObj.Account;
        if (!Cls) throw new Error('未找到类 Account');
        const acc = new Cls(100);
        acc.setBalance(250.5);
        const eNeg = expectThrows(() => acc.setBalance(-5), 'IllegalArgumentException');
        const keep = acc.getBalance();
        const eInit = expectThrows(() => new Cls(-1), 'IllegalArgumentException');
        return [
          { name: '合法初始化与修改', input: 'init 100 -> setBalance(250.5)', expected: '250.5', actual: String(keep), passed: approxEq(keep, 250.5) },
          { name: '负数修改拦截且原余额不变', input: 'setBalance(-5)', expected: '抛 IllegalArgumentException 且维持 250.5', actual: `${eNeg.msg}, balance=${keep}`, passed: eNeg.matched && approxEq(keep, 250.5) },
          { name: '负初始余额构造拦截', input: 'new Account(-1)', expected: '抛 IllegalArgumentException', actual: eInit.msg, passed: eInit.matched }
        ];
      }
    },

    'REV-13': {
      mode: 'main',
      maxPts: 25,
      ruleChecks: [
        { test: (m) => /\binterface\s+Measured\b/.test(m), title: '缺少 interface Measured', detail: '应定义接口 Measured。', fixHint: '写作 interface Measured { int usage(); }' },
        { test: (m) => /\babstract\s+class\s+Device\b/.test(m), title: '缺少 abstract class Device', detail: 'Device 应声明为抽象类并实现 Measured。', fixHint: '写作 abstract class Device implements Measured' }
      ],
      run(exportsObj, rt) {
        const { Light, Fan, DeviceDemo } = exportsObj;
        if (!Light || !Fan || !DeviceDemo) throw new Error('缺少 Light、Fan 或 DeviceDemo 类');
        const l = new Light(4);
        const f = new Fan(2);
        rt.clearStdout();
        if (typeof DeviceDemo.main === 'function') DeviceDemo.main([]);
        const out = rt.flushStdout().trim();
        return [
          { name: 'Light(4).usage()', input: 'new Light(4).usage()', expected: '12', actual: String(l.usage()), passed: l.usage() === 12 },
          { name: 'Fan(2).usage()', input: 'new Fan(2).usage()', expected: '10', actual: String(f.usage()), passed: f.usage() === 10 },
          { name: 'DeviceDemo.main() 多态输出', input: 'DeviceDemo.main()', expected: '22', actual: out || '(空)', passed: out === '22' }
        ];
      }
    },

    'PAST-27': {
      mode: 'method',
      maxPts: 15,
      run(exportsObj) {
        const fn = findMethodAcrossExports(exportsObj, 'sumPositive');
        if (!fn) throw new Error('未找到方法 sumPositive(int[] values)');
        return [
          { name: '真题原题样例', input: '{-2, 3, 0, 5, -1}', expected: '8', actual: String(fn([-2, 3, 0, 5, -1])), passed: fn([-2, 3, 0, 5, -1]) === 8 },
          { name: '全非正数（含 0）', input: '{-5, 0, -1}', expected: '0', actual: String(fn([-5, 0, -1])), passed: fn([-5, 0, -1]) === 0 },
          { name: '空数组返回 0', input: '{}', expected: '0', actual: String(fn([])), passed: fn([]) === 0 },
          { name: '全正数数组', input: '{1, 2, 10}', expected: '13', actual: String(fn([1, 2, 10])), passed: fn([1, 2, 10]) === 13 }
        ];
      }
    },

    'PAST-28': {
      mode: 'main',
      maxPts: 25,
      ruleChecks: [
        { test: (m) => /\binterface\s+Billable\b/.test(m), title: '缺少 interface Billable', detail: '应定义接口 Billable。', fixHint: '写作 interface Billable { int fee(); }' },
        { test: (m) => /\babstract\s+class\s+Vehicle\b/.test(m), title: '缺少 abstract class Vehicle', detail: 'Vehicle 应声明为抽象类并实现 Billable。', fixHint: '写作 abstract class Vehicle implements Billable' }
      ],
      run(exportsObj, rt) {
        const { Car, Truck, ParkingDemo } = exportsObj;
        if (!Car || !Truck || !ParkingDemo) throw new Error('缺少 Car、Truck 或 ParkingDemo 类');
        const c = new Car(3);
        const t = new Truck(2);
        const errNeg = expectThrows(() => new Car(-1), 'IllegalArgumentException');
        rt.clearStdout();
        if (typeof ParkingDemo.main === 'function') ParkingDemo.main([]);
        const out = rt.flushStdout().trim();
        return [
          { name: 'Car(3).fee()', input: 'new Car(3).fee()', expected: '12', actual: String(c.fee()), passed: c.fee() === 12 },
          { name: 'Truck(2).fee()', input: 'new Truck(2).fee()', expected: '14', actual: String(t.fee()), passed: t.fee() === 14 },
          { name: '负停车时长抛异常', input: 'new Car(-1)', expected: '抛 IllegalArgumentException', actual: errNeg.msg, passed: errNeg.matched },
          { name: 'ParkingDemo.main() 多态汇总', input: 'ParkingDemo.main()', expected: '26', actual: out || '(空)', passed: out === '26' }
        ];
      }
    }
  };

  // =========================================================================
  // 5. JAVAC ERROR TRANSLATOR (For Cloud / Local Real JDK Mode)
  // =========================================================================
  function parseJavacErrors(stderr, lineOffset = 0) {
    const out = [];
    const lines = String(stderr || '').split(/\r?\n/);
    for (const ln of lines) {
      const m = ln.match(/\.java:(\d+):\s*(error|warning):\s*(.+)$/);
      if (!m) continue;
      const rawLine = Math.max(1, Number(m[1]) - lineOffset);
      const sev = m[2] === 'warning' ? 'warning' : 'error';
      const msg = m[3].trim();
      out.push({
        line: rawLine,
        severity: sev,
        title: translateJavacMsg(msg),
        detail: `javac 原文（第 ${rawLine} 行）：${msg}`,
        fixHint: hintForJavacMsg(msg)
      });
    }
    return out;
  }

  function translateJavacMsg(msg) {
    if (/';' expected/.test(msg)) return '缺少分号 ";"';
    if (/cannot find symbol/.test(msg)) return '找不到变量、类名或方法名（请检查拼写/大小写/import）';
    if (/missing return statement/.test(msg)) return '非 void 方法缺少 return 返回语句';
    if (/incompatible types/.test(msg)) return '类型不匹配（赋值或返回值类型不兼容）';
    if (/attempting to assign weaker access privileges/.test(msg)) return '重写方法访问权限过窄（实现接口方法必须加 public）';
    if (/reached end of file while parsing/.test(msg)) return '缺少闭合大括号 "}"';
    if (/illegal start of expression/.test(msg)) return '表达式语法非法（检查括号、分号或多余关键字）';
    if (/non-static .* cannot be referenced from a static context/.test(msg)) return '静态方法不能直接访问非静态成员';
    if (/is abstract; cannot be instantiated/.test(msg)) return '抽象类或接口不能直接 new 实例化';
    return `编译错误：${msg}`;
  }

  function hintForJavacMsg(msg) {
    if (/';' expected/.test(msg)) return '在报错行或上一行末尾补上英文分号 ;';
    if (/cannot find symbol/.test(msg)) return '检查变量是否已声明、大小写是否一致、Vector 是否已 import java.util.Vector;';
    if (/missing return statement/.test(msg)) return '在方法所有分支末尾补全 return 返回值;';
    if (/attempting to assign weaker access privileges/.test(msg)) return '在重写方法前加上 public 修饰符';
    if (/reached end of file while parsing/.test(msg)) return '检查每个 { 是否都有配对的 }';
    return '根据上方报错行号核对语法与类型声明。';
  }

  // =========================================================================
  // 6. MAIN RUN ENTRYPOINT (Instant Engine + Optional Local/Cloud Real JDK)
  // =========================================================================
  function runInstant(q, userCode) {
    const spec = TEST_SUITES[q.id];
    const maxPts = (spec && spec.maxPts) || q.points || 15;
    const diagnostics = analyzeDiagnostics(userCode, q);
    const fatalErrors = diagnostics.filter((d) => d.severity === 'error');

    if (fatalErrors.length > 0) {
      return {
        engine: '⚡ 内置 Java 即时评测引擎',
        phase: 'compile',
        ok: false,
        diagnostics,
        runtimeError: null,
        stdout: '',
        tests: [],
        passedCount: 0,
        totalCount: 0,
        estimatedPts: 0,
        maxPts
      };
    }

    if (!spec) {
      return {
        engine: '⚡ 内置 Java 即时评测引擎',
        phase: 'analyze_only',
        ok: true,
        diagnostics,
        runtimeError: null,
        stdout: '',
        tests: [],
        passedCount: 0,
        totalCount: 0,
        estimatedPts: maxPts,
        maxPts
      };
    }

    let compiled;
    try {
      compiled = compileJavaToJsModule(userCode, spec.mode);
    } catch (e) {
      diagnostics.unshift({
        line: 1,
        severity: 'error',
        title: '代码结构解析失败',
        detail: String(e.message || e),
        fixHint: '请确认类/方法声明与大括号结构完整。'
      });
      return {
        engine: '⚡ 内置 Java 即时评测引擎',
        phase: 'compile',
        ok: false,
        diagnostics,
        runtimeError: null,
        stdout: '',
        tests: [],
        passedCount: 0,
        totalCount: 0,
        estimatedPts: 0,
        maxPts
      };
    }

    const rt = createJavaSandbox(spec.virtualFiles || {}, spec.virtualSqlRows || []);
    let tests = [];
    let runtimeError = null;
    try {
      const envKeys = Object.keys(rt.env);
      const envVals = Object.values(rt.env);
      const factory = new Function(...envKeys, compiled.js);
      const exportsObj = factory(...envVals);
      tests = spec.run(exportsObj, rt) || [];
    } catch (e) {
      runtimeError = `${e.name || 'RuntimeError'}: ${e.message || String(e)}`;
    }

    const passedCount = tests.filter((t) => t.passed).length;
    const totalCount = tests.length;
    const warnPenalty = diagnostics.filter((d) => d.severity === 'warning').length > 0 ? 1 : 0;
    let estimatedPts = totalCount > 0
      ? Math.round((passedCount / totalCount) * maxPts)
      : 0;
    if (passedCount === totalCount && totalCount > 0 && warnPenalty > 0 && estimatedPts === maxPts) {
      estimatedPts = Math.max(0, maxPts - 1);
    }

    return {
      engine: '⚡ 内置 Java 即时评测引擎',
      phase: runtimeError ? 'runtime' : 'done',
      ok: !runtimeError && totalCount > 0 && passedCount === totalCount,
      diagnostics,
      runtimeError,
      stdout: rt.flushStdout(),
      tests,
      passedCount,
      totalCount,
      estimatedPts,
      maxPts
    };
  }

  function buildRealJavaSourceForCloud(q, userCode) {
    const spec = TEST_SUITES[q.id];
    const mode = spec ? spec.mode : 'classes';
    const raw = String(userCode || '').replace(/\r\n/g, '\n');
    const withoutImports = raw.replace(/^\s*import\s+[^;]+;\s*$/gm, '');
    const userImports = (raw.match(/^\s*import\s+[^;]+;/gm) || []).join('\n');
    const baseImports = 'import java.util.*;\nimport java.io.*;\n' + userImports + '\n';

    if (mode === 'method') {
      const header = `${baseImports}public class Main {\n`;
      const offset = header.split('\n').length - 1;
      const code = `${header}${withoutImports}\n  public static void main(String[] args) {\n    System.out.println("COMPILE_OK");\n  }\n}`;
      return { code, mainClass: 'Main', lineOffset: offset };
    }
    if (mode === 'snippet') {
      const header = `${baseImports}import java.sql.*;\npublic class Main {\n  public static void main(String[] args) throws Exception {\n    String url = "", user = "", password = "", sql = "";\n    if (args.length > 99) {\n`;
      const offset = header.split('\n').length - 1;
      const code = `${header}${withoutImports}\n    }\n    System.out.println("COMPILE_OK");\n  }\n}`;
      return { code, mainClass: 'Main', lineOffset: offset };
    }
    // Full classes or main: strip `public` from non-Main classes so single-file javac always succeeds
    const strippedPub = withoutImports.replace(/\bpublic\s+(class|interface|abstract\s+class)\b/g, '$1');
    const hasMain = /\bvoid\s+main\s*\(\s*String/.test(strippedPub);
    const mainOwner = (strippedPub.match(/\bclass\s+([A-Za-z_$]\w*)/g) || [])
      .map((s) => s.replace(/\bclass\s+/, ''))
      .pop();
    const header = `${baseImports}`;
    const offset = header.split('\n').length - 1;
    const driver = `\npublic class Main {\n  public static void main(String[] args) throws Exception {\n    ${hasMain && mainOwner ? `${mainOwner}.main(args);` : 'System.out.println("COMPILE_OK");'}\n  }\n}`;
    return { code: `${header}${strippedPub}${driver}`, mainClass: 'Main', lineOffset: offset };
  }

  async function runWithRealJdk(q, userCode) {
    // 1. Try instant local JDK companion first (if user started local-java-judge.mjs),
    // 2. Then try public CORS-enabled Java sandbox API,
    // 3. Otherwise fall back seamlessly to built-in instant engine!
    const instantRes = runInstant(q, userCode);
    const pkg = buildRealJavaSourceForCloud(q, userCode);
    const spec = TEST_SUITES[q.id];

    // Helper with timeout
    async function fetchJson(url, payload, timeoutMs = 4500) {
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), timeoutMs);
      try {
        const resp = await fetch(url, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
          signal: ctrl.signal
        });
        if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
        return await resp.json();
      } finally {
        clearTimeout(timer);
      }
    }

    // Attempt 1: Local JDK companion (http://127.0.0.1:38888/compile)
    try {
      const res = await fetchJson('http://127.0.0.1:38888/compile', {
        code: pkg.code,
        mainClass: pkg.mainClass,
        files: (spec && spec.virtualFiles) || {}
      }, 2500);
      if (res && res.phase === 'compile' && !res.ok) {
        const javacErrs = parseJavacErrors(res.stderr, pkg.lineOffset);
        return Object.assign({}, instantRes, {
          engine: '💻 本机真实 JDK (javac) 编译评测',
          phase: 'compile',
          ok: false,
          diagnostics: javacErrs.length ? javacErrs : instantRes.diagnostics,
          rawJavacOutput: res.stderr
        });
      }
      if (res && res.phase === 'run') {
        return Object.assign({}, instantRes, {
          engine: '💻 本机真实 JDK (javac) 编译验证通过 + 自动化单测',
          realJdkVerified: true,
          realJdkStdout: res.stdout,
          rawJavacOutput: res.stderr || ''
        });
      }
    } catch {
      // Local companion not running — try public cloud endpoint
    }

    // Attempt 2: Public CORS Java compiler sandbox
    try {
      const res = await fetchJson('https://java-sandbox.sajitkhadka.com/api/compile', {
        code: pkg.code,
        stdin: ''
      }, 7000);
      const stderr = String(res.stderr || res.error || res.compileError || '');
      const stdout = String(res.stdout || res.output || '');
      const hasCompileErr = !!(res.compileError || (/\.java:\d+:\s*error:/.test(stderr)));
      if (hasCompileErr) {
        const javacErrs = parseJavacErrors(stderr, pkg.lineOffset);
        return Object.assign({}, instantRes, {
          engine: '☁️ 云端真实 JDK (javac) 编译诊断',
          phase: 'compile',
          ok: false,
          diagnostics: javacErrs.length ? javacErrs : instantRes.diagnostics,
          rawJavacOutput: stderr
        });
      }
      return Object.assign({}, instantRes, {
        engine: '☁️ 云端真实 JDK 验证通过 + 自动化单测',
        realJdkVerified: true,
        realJdkStdout: stdout,
        rawJavacOutput: stderr
      });
    } catch {
      // Cloud unreachable / blocked by campus Wi-Fi -> graceful instant fallback
      return Object.assign({}, instantRes, {
        engine: '⚡ 内置 Java 引擎（云端 JDK 暂不可达，已自动无缝切换本地引擎）',
        cloudFallback: true
      });
    }
  }

  window.JAVA_RUNNER = {
    hasSuite(qId) {
      return !!TEST_SUITES[qId];
    },
    supportedIds() {
      return Object.keys(TEST_SUITES);
    },
    analyzeDiagnostics,
    runInstant,
    runWithRealJdk,
    parseJavacErrors
  };
})();
