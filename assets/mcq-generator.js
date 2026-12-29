(function () {
  function randInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }

  function pick(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
  }

  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  // Build 4 unique shuffled options where `correctText` is guaranteed to be included
  function makeUniqueOptions(correctText, distractorPool) {
    const cStr = String(correctText);
    const set = new Set([cStr]);
    const list = [cStr];
    for (const d of shuffle(distractorPool)) {
      const s = String(d);
      if (!set.has(s)) {
        set.add(s);
        list.push(s);
        if (list.length === 4) break;
      }
    }
    // Fallback padding if pool was tiny
    let pad = 1;
    while (list.length < 4) {
      const cand = `${cStr} (${pad++})`;
      if (!set.has(cand)) { set.add(cand); list.push(cand); }
    }
    const finalOpts = shuffle(list);
    return {
      options: finalOpts,
      answer: finalOpts.indexOf(cStr)
    };
  }

  let genSeq = 1;
  function nextId(cat) {
    return `GEN-${cat}-${String(genSeq++).padStart(3, '0')}`;
  }

  // 14 Parametric Exam Generators (aligned 1:1 with NCUT Java exam & review-a)
  const GENERATORS = [
    {
      key: 'arith',
      label: '整除与取余',
      chapter: 'L02',
      build() {
        const useNeg = Math.random() < 0.4;
        const b = pick([3, 4, 5, 6, 7]);
        let a = randInt(11, 59);
        if (a % b === 0) a += randInt(1, b - 1);
        if (useNeg) a = -a;
        const q = Math.trunc(a / b);
        const r = a - q * b; // Java % matches dividend sign
        const correct = `${q} 与 ${r}`;
        const pyQ = Math.floor(a / b);
        const pyR = ((a % b) + b) % b;
        const distractors = [
          `${q} 与 ${Math.abs(r) === r ? r + 1 : Math.abs(r)}`,
          `${(a / b).toFixed(1)} 与 ${r}`,
          `${r} 与 ${q}`,
          `${pyQ} 与 ${pyR}`,
          `${q + 1} 与 ${r}`,
          `${q - 1} 与 ${b - Math.abs(r)}`
        ];
        const { options, answer } = makeUniqueOptions(correct, distractors);
        return {
          id: nextId('ARITH'),
          chapter: 'L02',
          type: 'single',
          difficulty: useNeg ? 2 : 1,
          source: '随机生成器 · 整除与取余 (第2讲 §3.3 & review-a §6)',
          prompt: `在 Java 中，表达式 \`${a} / ${b}\` 与 \`${a} % ${b}\` 的计算结果分别是？`,
          options,
          answer,
          explanation: `Java 中两个 int 相除向零截断：\`${a} / ${b} = ${q}\`；取余 \`%\` 符号与被除数 \`${a}\` 一致，满足 \`${a} == ${q} * ${b} + (${r})\`，因此 \`${a} % ${b} = ${r}\`。`
        };
      }
    },
    {
      key: 'inc',
      label: '自增与 n=n++',
      chapter: 'L02',
      build() {
        const mode = randInt(0, 2);
        if (mode === 0) {
          const n = randInt(8, 35);
          const correct = `${n}`;
          const { options, answer } = makeUniqueOptions(correct, [`${n + 1}`, `${n + 2}`, `${n - 1}`, `0`]);
          return {
            id: nextId('INC'),
            chapter: 'L02',
            type: 'single',
            difficulty: 2,
            source: '随机生成器 · 自增陷阱 (第2讲 §3.3.2 & review-a §30)',
            prompt: '执行下列代码后，控制台输出的结果是？',
            code: `int n = ${n};\nn = n++;\nSystem.out.println(n);`,
            options,
            answer,
            explanation: `\`n++\` 先取出旧值 \`${n}\` 暂存，再将 \`n\` 自增为 \`${n + 1}\`，但最后的赋值 \`n = ${n}\` 又把旧值写回，因此最终仍输出 \`${n}\`。`
          };
        } else if (mode === 1) {
          const l0 = randInt(2, 9);
          const r0 = randInt(1, 8);
          const l1 = l0 + 1;
          const total = l1 + r0;
          const r1 = r0 + 1;
          const correct = `${l1},${r1},${total}`;
          const distractors = [
            `${l1},${r1},${l0 + r0}`,
            `${l1},${r1},${l1 + r1}`,
            `${l0},${r1},${total}`,
            `${l1},${r0},${total}`
          ];
          const { options, answer } = makeUniqueOptions(correct, distractors);
          return {
            id: nextId('INC'),
            chapter: 'L02',
            type: 'single',
            difficulty: 2,
            source: '随机生成器 · 前后自增表达式 (review-a §7)',
            prompt: '执行下列代码后，控制台输出的是？',
            code: `int left = ${l0};\nint right = ${r0};\nint total = ++left + right++;\nSystem.out.println(left + "," + right + "," + total);`,
            options,
            answer,
            explanation: `\`++left\` 先自增为 \`${l1}\` 再参与加法；\`right++\` 先交出旧值 \`${r0}\` 再自增为 \`${r1}\`。所以 \`total = ${l1} + ${r0} = ${total}\`，输出 \`${correct}\`。`
          };
        } else {
          const a0 = randInt(3, 12);
          const k = pick([2, 3, 4]);
          const isPre = Math.random() < 0.5;
          const y = isPre ? (a0 + 1) * k : a0 * k;
          const correct = `x=${a0 + 1}, y=${y}`;
          const { options, answer } = makeUniqueOptions(correct, [
            `x=${a0 + 1}, y=${isPre ? a0 * k : (a0 + 1) * k}`,
            `x=${a0}, y=${y}`,
            `x=${a0}, y=${a0 * k + 1}`
          ]);
          return {
            id: nextId('INC'),
            chapter: 'L02',
            type: 'single',
            difficulty: 1,
            source: '随机生成器 · 单目自增 (第2讲 §3.3.2)',
            prompt: '执行下列语句后，`x` 与 `y` 的值分别是？',
            code: `int x = ${a0};\nint y = (${isPre ? '++x' : 'x++'}) * ${k};`,
            options,
            answer,
            explanation: isPre
              ? `前置 \`++x\` 先把 \`x\` 变为 \`${a0 + 1}\`，再乘以 \`${k}\` 得 \`y = ${y}\`。`
              : `后置 \`x++\` 先用旧值 \`${a0}\` 乘以 \`${k}\` 得 \`y = ${y}\`，随后 \`x\` 自增为 \`${a0 + 1}\`。`
          };
        }
      }
    },
    {
      key: 'ident',
      label: '标识符与文件名',
      chapter: 'L02',
      build() {
        const askFile = Math.random() < 0.35;
        if (askFile) {
          const cls = pick(['LibraryCard', 'StudentInfo', 'CourseBook', 'ScoreMeter', 'CampusPass', 'BankAccount']);
          const correct = `${cls}.java`;
          const { options, answer } = makeUniqueOptions(correct, [
            `${cls.toLowerCase()}.java`,
            `${cls}.class`,
            `Main.java`,
            `${cls}_1.java`
          ]);
          return {
            id: nextId('ID'),
            chapter: 'L02',
            type: 'single',
            difficulty: 1,
            source: '随机生成器 · 源文件命名 (第2讲 §1.4 & review-a §3)',
            prompt: `某源文件中单独声明了 \`public class ${cls} { ... }\`，它的标准文件名必须是？`,
            options,
            answer,
            explanation: `\`public\` 类的类名必须与文件名（去掉 \`.java\`）完全一致且严格区分大小写，因此必须是 \`${cls}.java\`。`
          };
        }
        const valids = ['total2', '_count', '$price', 'score_1', 'roomA2', 'maxValue', '_id9', '$sum2'];
        const invalids = ['2total', 'total-count', 'my score', 'class', 'int', 'user#1', '9name', 'public', 'first.name', 'void'];
        const ok = pick(valids);
        const { options, answer } = makeUniqueOptions(ok, invalids);
        return {
          id: nextId('ID'),
          chapter: 'L02',
          type: 'single',
          difficulty: 1,
          source: '随机生成器 · 合法标识符 (第2讲 §2.2 & review-a §4)',
          prompt: '下列哪一个可以作为合法的 Java 变量名（标识符）？',
          options,
          answer,
          explanation: `Java 标识符只能由字母、数字、下划线 \`_\` 和美元符号 \`$\` 组成，不能以数字开头，不能包含连字符 \`-\`、空格、\`#\` 或 \`.\`，也不能使用关键字。\`${ok}\` 合法。`
        };
      }
    },
    {
      key: 'string',
      label: 'String 常用方法',
      chapter: 'L07',
      build() {
        const words = ['Java', 'robot', 'Campus', 'Beijing', 'Vector', 'Socket', 'String', 'Scanner'];
        const w = pick(words);
        const mode = randInt(0, 2);
        if (mode === 0) {
          const i = randInt(0, w.length - 2);
          const j = randInt(i + 1, w.length);
          const sub = w.slice(i, j);
          const { options, answer } = makeUniqueOptions(`"${sub}"`, [
            `"${w.slice(i, Math.min(w.length, j + 1))}"`,
            `"${w.slice(Math.max(0, i - 1), j)}"`,
            `"${w.slice(i + 1, j + 1) || w.slice(0, 1)}"`,
            `"${w.slice(0, i) || w.slice(-1)}"`
          ]);
          return {
            id: nextId('STR'),
            chapter: 'L07',
            type: 'single',
            difficulty: 1,
            source: '随机生成器 · String.substring (第7讲 §3 & 真题填7)',
            prompt: `已知 \`String s = "${w}";\`，表达式 \`s.substring(${i}, ${j})\` 返回的字符串是？`,
            options,
            answer,
            explanation: `\`substring(${i}, ${j})\` 采用左闭右开区间 \`[${i}, ${j})\`，截取下标 ${i} 到 ${j - 1} 共 ${j - i} 个字符，结果为 \`"${sub}"\`。`
          };
        } else if (mode === 1) {
          const idx = randInt(0, w.length - 1);
          const ch = w[idx];
          const others = [...new Set(w.split('').filter(c => c !== ch))].map(c => `'${c}'`);
          const { options, answer } = makeUniqueOptions(`'${ch}'`, [...others, `'${w[0]}'`, `StringIndexOutOfBoundsException`]);
          return {
            id: nextId('STR'),
            chapter: 'L07',
            type: 'single',
            difficulty: 1,
            source: '随机生成器 · String.charAt (review-a §10)',
            prompt: `已知 \`String s = "${w}";\`，表达式 \`s.charAt(${idx})\` 的返回值是？`,
            options,
            answer,
            explanation: `\`charAt\` 从下标 0 开始索引，\`"${w}"\` 的下标 ${idx} 对应的字符是 \`'${ch}'\`。`
          };
        } else {
          const correct = `${w.length}`;
          const { options, answer } = makeUniqueOptions(correct, [`${w.length - 1}`, `${w.length + 1}`, `0`]);
          return {
            id: nextId('STR'),
            chapter: 'L07',
            type: 'single',
            difficulty: 1,
            source: '随机生成器 · String.length (第7讲 §3.1 & 真题选12)',
            prompt: `执行 \`String s = "${w}";\` 后，\`s.length()\` 的返回值为？`,
            options,
            answer,
            explanation: `字符串 \`"${w}"\` 包含 ${w.length} 个字符，因此 \`s.length()\` 返回 \`${w.length}\`。`
          };
        }
      }
    },
    {
      key: 'array',
      label: '一维与二维数组',
      chapter: 'L02',
      build() {
        const is2D = Math.random() < 0.45;
        if (is2D) {
          const r = randInt(2, 6);
          const c = randInt(2, 6);
          const askRow = Math.random() < 0.5;
          const expr = askRow ? 'grid.length' : `grid[${randInt(0, r - 1)}].length`;
          const ans = askRow ? r : c;
          const { options, answer } = makeUniqueOptions(`${ans}`, [`${r * c}`, `${askRow ? c : r}`, `${ans - 1}`, `${ans + 1}`]);
          return {
            id: nextId('ARR'),
            chapter: 'L02',
            type: 'single',
            difficulty: 1,
            source: '随机生成器 · 二维数组长度 (review-a §9)',
            prompt: `已知 \`int[][] grid = new int[${r}][${c}];\`，表达式 \`${expr}\` 的值是？`,
            options,
            answer,
            explanation: `二维数组 \`grid.length\` 是行数（\`${r}\`），\`grid[i].length\` 是第 \`i\` 行的列数（\`${c}\`），故 \`${expr} == ${ans}\`。`
          };
        }
        const arr = [randInt(1, 5), randInt(2, 7), randInt(3, 9)];
        if (arr[1] === arr[0]) arr[1]++;
        if (arr[2] === arr[1]) arr[2]++;
        const idx = pick([0, 1, 2]);
        let newVal = randInt(6, 15);
        while (arr.includes(newVal)) newVal++;
        const after = arr.slice();
        after[idx] = newVal;
        const d1 = arr.slice(); d1[(idx + 1) % 3] = newVal;
        const d2 = arr.slice(); d2[(idx + 2) % 3] = newVal;
        const d3 = [newVal, newVal, arr[2]];
        const { options, answer } = makeUniqueOptions(after.join(', '), [d1.join(', '), d2.join(', '), d3.join(', '), arr.join(', ')]);
        return {
          id: nextId('ARR'),
          chapter: 'L02',
          type: 'single',
          difficulty: 1,
          source: '随机生成器 · 数组下标修改 (真题选18 & review-a §9)',
          prompt: `已知 \`int[] a = {${arr.join(', ')}};\`，执行 \`a[${idx}] = ${newVal};\` 后，数组 \`a\` 中元素依次为？`,
          options,
          answer,
          explanation: `数组下标从 0 开始，\`a[${idx}]\` 指向第 ${idx + 1} 个元素，修改后依次为 \`${after.join(', ')}\`。`
        };
      }
    },
    {
      key: 'concat',
      label: '字符串连接 +',
      chapter: 'L02',
      build() {
        const a = randInt(10, 45);
        const b = randInt(10, 45);
        const tag = pick(['#', '==', 'A:', 'ID']);
        const leftStr = Math.random() < 0.5;
        const expr = leftStr ? `"${tag}" + ${a} + ${b}` : `${a} + ${b} + "${tag}"`;
        const ans = leftStr ? `${tag}${a}${b}` : `${a + b}${tag}`;
        const wrong1 = leftStr ? `${tag}${a + b}` : `${a}${b}${tag}`;
        const wrong2 = leftStr ? `${a + b}${tag}` : `${tag}${a + b}`;
        const wrong3 = `${a}${tag}${b}`;
        const { options, answer } = makeUniqueOptions(ans, [wrong1, wrong2, wrong3]);
        return {
          id: nextId('CAT'),
          chapter: 'L02',
          type: 'single',
          difficulty: 2,
          source: '随机生成器 · 字符串连接结合性 (第2讲 §3.2)',
          prompt: `执行 \`System.out.println(${expr});\` 的输出结果是？`,
          options,
          answer,
          explanation: leftStr
            ? `\`+\` 从左向右计算：先 \`"${tag}" + ${a}\` 得到字符串 \`"${tag}${a}"\`，再拼 \`${b}\` 得 \`${ans}\`。`
            : `\`+\` 从左向右计算：左侧 \`${a} + ${b}\` 都是整数先相加得 \`${a + b}\`，再与 \`"${tag}"\` 拼接得 \`${ans}\`。`
        };
      }
    },
    {
      key: 'logic',
      label: '短路逻辑 && / &',
      chapter: 'L02',
      build() {
        const x0 = randInt(2, 6);
        const y0 = x0 + randInt(1, 4); // x0 < y0 so (x > y) is false
        const isShort = Math.random() < 0.5;
        const op = isShort ? '&&' : '&';
        const x1 = isShort ? x0 : x0 + 1;
        const y1 = isShort ? y0 : y0 - 1;
        const correct = `x=${x1}, y=${y1}`;
        const { options, answer } = makeUniqueOptions(correct, [
          `x=${isShort ? x0 + 1 : x0}, y=${isShort ? y0 - 1 : y0}`,
          `x=${x0 + 1}, y=${y0}`,
          `x=${x0}, y=${y0 - 1}`
        ]);
        return {
          id: nextId('LOG'),
          chapter: 'L02',
          type: 'single',
          difficulty: 2,
          source: '随机生成器 · 简洁与 vs 非简洁与 (第2讲 §3.5.1)',
          prompt: '执行下列代码后，变量 `x` 和 `y` 的值分别是？',
          code: `int x = ${x0}, y = ${y0};\nboolean b = (x > y) ${op} (x++ == y--);`,
          options,
          answer,
          explanation: isShort
            ? `\`&&\` 为短路（简洁）与，左侧 \`${x0} > ${y0}\` 为 false，右侧 \`x++ == y--\` 不执行，因此 \`x=${x1}, y=${y1}\`。`
            : `\`&\` 为非短路（非简洁）与，即使左侧为 false 仍会计算右侧 \`x++ == y--\`，因此 \`x\` 自增为 \`${x1}\`、\`y\` 自减为 \`${y1}\`。`
        };
      }
    },
    {
      key: 'loop',
      label: '循环与 continue/break',
      chapter: 'L02',
      build() {
        const vals = Array.from({ length: 5 }, () => randInt(1, 9));
        const thresh = randInt(3, 6);
        const strict = Math.random() < 0.5;
        const op = strict ? '>' : '>=';
        let sum = 0, altSum = 0, count = 0;
        const picked = [];
        for (const v of vals) {
          if (strict ? v > thresh : v >= thresh) { sum += v; count++; picked.push(v); }
          if (strict ? v >= thresh : v > thresh) altSum += v;
        }
        const totalAll = vals.reduce((a, b) => a + b, 0);
        const { options, answer } = makeUniqueOptions(`${sum}`, [
          `${altSum === sum ? sum + thresh : altSum}`,
          `${count}`,
          `${totalAll}`,
          `${sum + 1}`
        ]);
        return {
          id: nextId('LOOP'),
          chapter: 'L02',
          type: 'single',
          difficulty: 2,
          source: '随机生成器 · 循环筛选累加 (真题阅1 & review-a §23)',
          prompt: '阅读下列代码，控制台输出的 `total` 值是？',
          code: `int[] values = {${vals.join(', ')}};\nint total = 0;\nfor (int v : values) {\n    if (v ${op} ${thresh}) {\n        total += v;\n    }\n}\nSystem.out.println(total);`,
          options,
          answer,
          explanation: `满足 \`v ${op} ${thresh}\` 的元素依次为 [${picked.join(', ') || '无'}]，累加求和得 \`${sum}\`。`
        };
      }
    },
    {
      key: 'vector',
      label: 'Vector 增删下标',
      chapter: 'L07',
      build() {
        const pool = ['east', 'west', 'north', 'south', 'alpha', 'beta', 'gamma', 'delta'];
        const items = shuffle(pool).slice(0, 4);
        const remIdx = pick([0, 1]);
        const after = items.slice();
        const removed = after.splice(remIdx, 1)[0];
        const queryIdx = pick([0, 1]);
        const ans = `"${after[queryIdx]}"`;
        const { options, answer } = makeUniqueOptions(ans, [
          `"${items[queryIdx]}"`,
          `"${removed}"`,
          `"${after[after.length - 1]}"`,
          `null`
        ]);
        return {
          id: nextId('VEC'),
          chapter: 'L07',
          type: 'single',
          difficulty: 1,
          source: '随机生成器 · Vector 删除前移 (第7讲 §2 & review-a §17)',
          prompt: '执行下列 `Vector` 操作后，输出的结果是？',
          code: `Vector<String> list = new Vector<>();\nlist.add("${items[0]}");\nlist.add("${items[1]}");\nlist.add("${items[2]}");\nlist.add("${items[3]}");\nlist.remove(${remIdx});\nSystem.out.println(list.get(${queryIdx}));`,
          options,
          answer,
          explanation: `调用 \`remove(${remIdx})\` 删除 \`"${removed}"\` 后，后续元素整体前移，新列表为 \`[${after.map(x => `"${x}"`).join(', ')}]\`，因此 \`get(${queryIdx})\` 返回 \`${ans}\`。`
        };
      }
    },
    {
      key: 'poly',
      label: '多态两步判定',
      chapter: 'L06',
      build() {
        const pairs = [
          { base: 'Animal', sub: 'Dog', m: 'speak', bRet: 'animal', sRet: 'dog', extra: 'bark(2)' },
          { base: 'Screen', sub: 'TouchScreen', m: 'mode', bRet: 'text', sRet: 'touch', extra: 'mode(2)' },
          { base: 'Device', sub: 'Fan', m: 'label', bRet: 'device', sRet: 'fan', extra: 'setSpeed(3)' },
          { base: 'Person', sub: 'Chinese', m: 'greet', bRet: 'hello', sRet: 'nihao', extra: 'setPinyin("Li")' }
        ];
        const p = pick(pairs);
        const askCompileErr = Math.random() < 0.5;
        if (askCompileErr) {
          const correct = `编译失败，因为声明类型 ${p.base} 中没有 ${p.extra} 方法`;
          const { options, answer } = makeUniqueOptions(correct, [
            `编译运行均正常，直接执行 ${p.sub} 的 ${p.extra}`,
            `编译通过，运行时抛出 ClassCastException`,
            `编译通过，运行时抛出 NullPointerException`
          ]);
          return {
            id: nextId('POLY'),
            chapter: 'L06',
            type: 'single',
            difficulty: 2,
            source: '随机生成器 · 父类引用访问范围 (第6讲 §5.2 & review-a §14)',
            prompt: `已知 \`${p.sub} extends ${p.base}\`，方法 \`${p.extra}\` 仅定义在 \`${p.sub}\` 中。执行下列代码会发生什么？`,
            code: `${p.base} ref = new ${p.sub}();\nref.${p.extra};`,
            options,
            answer,
            explanation: `多态两步判定第一步：编译时检查声明类型 \`${p.base}\` 是否有该方法签名；\`${p.base}\` 中没有 \`${p.extra}\`，直接编译报错。`
          };
        }
        const correct = `输出 "${p.sRet}"（编译看 ${p.base}，运行看实际类型 ${p.sub}）`;
        const { options, answer } = makeUniqueOptions(correct, [
          `输出 "${p.bRet}"（只看声明类型 ${p.base}）`,
          `编译失败，不能把 ${p.sub} 赋给 ${p.base}`,
          `运行时抛出 ClassCastException`
        ]);
        return {
          id: nextId('POLY'),
          chapter: 'L06',
          type: 'single',
          difficulty: 2,
          source: '随机生成器 · 运行时多态 (真题阅2 & review-a §32)',
          prompt: `已知 \`${p.sub} extends ${p.base}\` 并重写了 \`${p.m}()\`（父类输出 \`"${p.bRet}"\`，子类输出 \`"${p.sRet}"\`）。执行下列代码的结果是？`,
          code: `${p.base} ref = new ${p.sub}();\nref.${p.m}();`,
          options,
          answer,
          explanation: `\`ref\` 声明类型为 \`${p.base}\`（存在 \`${p.m}()\`，编译通过），实际类型为 \`${p.sub}\`，运行时动态绑定执行子类重写版本输出 \`"${p.sRet}"\`。`
        };
      }
    },
    {
      key: 'except',
      label: '异常处理与 finally',
      chapter: 'L09',
      build() {
        const init = randInt(1, 4);
        const d1 = pick([2, 3, 4]);
        const d2 = pick([2, 3, 6]);
        const numer = 12;
        const r1 = init + Math.trunc(numer / d1);
        const r3 = r1 + Math.trunc(numer / d2);
        const correct = `${r1} / skip / ${r1} / ${r3}`;
        const { options, answer } = makeUniqueOptions(correct, [
          `${r1} / skip / ${r3}`,
          `${r1} / skip / 0 / ${Math.trunc(numer / d2)}`,
          `${r1} / ${r3}`,
          `skip / ${r1} / ${r3}`
        ]);
        return {
          id: nextId('EXC'),
          chapter: 'L09',
          type: 'single',
          difficulty: 2,
          source: '随机生成器 · 循环内 try-catch-finally (review-a §19)',
          prompt: '阅读下列代码，按先后顺序输出的各行内容依次是？',
          code: `int total = ${init};\nfor (int d : new int[]{${d1}, 0, ${d2}}) {\n    try {\n        total += ${numer} / d;\n    } catch (ArithmeticException e) {\n        System.out.println("skip");\n    } finally {\n        System.out.println(total);\n    }\n}`,
          options,
          answer,
          explanation: `第1轮 total=${init}+${numer}/${d1}=${r1}，finally 输出 ${r1}；第2轮除0进 catch 输出 skip（total 仍为 ${r1}），finally 输出 ${r1}；第3轮继续，total=${r1}+${numer}/${d2}=${r3}，finally 输出 ${r3}。`
        };
      }
    },
    {
      key: 'mod',
      label: '修饰符与访问控制',
      chapter: 'L04',
      build() {
        const bank = [
          {
            q: '下列哪一个类或方法声明会【导致编译错误】？',
            c: 'abstract private void run();',
            w: ['public abstract void run();', 'protected abstract void run();', 'public static final int N = 5;', 'final class Helper {}'],
            e: '`abstract` 抽象方法必须被子类重写，而 `private` 对子类不可见，两者组合非法。'
          },
          {
            q: '若希望一个成员不仅同包类可访问，不同包的子类也能访问，但不同包的非子类不可访问，应使用？',
            c: 'protected',
            w: ['private', 'public', '不写任何修饰符（默认）', 'static'],
            e: '`protected` 的可见范围正是“同包中的所有类 + 所有子类（含跨包子类）”。'
          },
          {
            q: '关于 `final` 修饰符，下列哪一条描述是【错误】的？',
            c: 'final 修饰的引用变量所指对象内部的非 final 字段也不能修改',
            w: ['final 修饰的类不能有子类', 'final 修饰的方法不能被子类重写', '已初始化的 final 局部变量不能再次赋值', 'final 修饰的引用不能重新指向另一个对象'],
            e: '`final` 引用限制的是“引用地址不可变”，对象内部可变字段仍能修改。'
          },
          {
            q: '以下哪个关键字既可以用来声明常量，也可以用来禁止类被继承或方法被重写？',
            c: 'final',
            w: ['static', 'abstract', 'volatile', 'private'],
            e: '`final` 修饰变量为常量、修饰方法不可重写、修饰类不可继承。'
          }
        ];
        const item = pick(bank);
        const { options, answer } = makeUniqueOptions(item.c, item.w);
        return {
          id: nextId('MOD'),
          chapter: 'L04',
          type: 'single',
          difficulty: 1,
          source: '随机生成器 · 修饰符与访问控制 (第4讲)',
          prompt: item.q,
          options,
          answer,
          explanation: item.e
        };
      }
    },
    {
      key: 'adv',
      label: 'IO / 线程 / TCP / JDBC',
      chapter: 'L10',
      build() {
        const scenarios = [
          { ch: 'L10', q: '按【原始字节】读取图片或二进制文件，应选用的类是？', c: 'FileInputStream', w: ['FileReader', 'FileWriter', 'BufferedWriter', 'FileOutputStream'], e: '`FileInputStream` 是面向字节的文件输入流；`FileReader` 用于按字符读文本。' },
          { ch: 'L10', q: '按【字符】读取纯文本文件，应选用的类是？', c: 'FileReader', w: ['FileInputStream', 'FileWriter', 'FileOutputStream', 'BufferedOutputStream'], e: '`FileReader` 是面向字符的文件输入流。' },
          { ch: 'L10', q: '按【字符】将文本内容保存到文件中，适用的类是？', c: 'FileWriter', w: ['FileReader', 'FileInputStream', 'InputStreamReader', 'BufferedInputStream'], e: '`FileWriter`（以及 `BufferedWriter`）是面向字符的输出流。' },
          { ch: 'L10', q: '`BufferedReader.readLine()` 读到空行和到达文件末尾时分别返回？', c: '空字符串 ""、null', w: ['null、空字符串 ""', '空字符串 ""、-1', '"\\n"、null', 'null、null'], e: '空行是有效的一行返回 `""`，读不到新行到达 EOF 才返回 `null`。' },
          { ch: 'L09', q: '在 Java 中启动一个新线程执行 `run()` 中的逻辑，必须调用？', c: 'Thread.start()', w: ['Thread.run()', 'Runnable.start()', 'Thread.sleep()', 'Object.wait()'], e: '只有调用 `start()` 才会启动新线程，直接调 `run()` 只是普通同步调用。' },
          { ch: 'L11', q: 'TCP 服务器端调用 `ServerSocket.accept()` 后，用来向该客户端回复数据的对象是？', c: 'accept() 返回的已连接 Socket 对象', w: ['原来的 ServerSocket 对象', 'DatagramSocket 对象', 'InetAddress 对象', 'DriverManager 对象'], e: '`ServerSocket` 只管监听，收发数据必须通过 `accept()` 返回的 `Socket` 取得输入输出流。' },
          { ch: 'L11', q: '在 Java 网络编程中，用于无连接 UDP 数据报通信的类是？', c: 'DatagramSocket', w: ['ServerSocket', 'Socket', 'ResultSet', 'BufferedReader'], e: 'TCP 用 `ServerSocket`/`Socket`，UDP 用 `DatagramSocket`。' },
          { ch: 'L12', q: 'JDBC 中刚执行 `ResultSet rs = stmt.executeQuery(sql);` 尚未调用 `rs.next()` 时，游标位于？', c: '第一行之前', w: ['第一行', '最后一行', '最后一行之后'], e: '游标起初在首行之前，必须先调 `rs.next()` 返回 `true` 后才能读取列值。' },
          { ch: 'L12', q: '在 JDBC 三步曲中，真正向数据库发出 `SELECT` 并返回 `ResultSet` 的调用是？', c: 'stmt.executeQuery(sql)', w: ['DriverManager.getConnection(...)', 'conn.createStatement()', 'rs.getString("name")'], e: '`getConnection` 建连接、`createStatement` 建语句对象、`executeQuery(sql)` 才真正执行查询。' }
        ];
        const s = pick(scenarios);
        const { options, answer } = makeUniqueOptions(s.c, s.w);
        return {
          id: nextId('ADV'),
          chapter: s.ch,
          type: 'single',
          difficulty: 1,
          source: '随机生成器 · 高级编程速记 (第9–12讲 & review-a §21–22)',
          prompt: s.q,
          options,
          answer,
          explanation: s.e
        };
      }
    },
    {
      key: 'kw',
      label: '关键字与基本类型',
      chapter: 'L02',
      build() {
        const pairs = [
          { q: 'Java 源文件中用于声明所属包的关键字是？', c: 'package', w: ['import', 'class', 'extends', 'public'], e: '`package` 声明所属包，必须为源文件第一条语句。' },
          { q: '在实例方法中用于引用当前对象的关键字是？', c: 'this', w: ['super', 'static', 'self', 'new'], e: '`this` 指向当前对象，常用于区分成员变量与同名形参。' },
          { q: '声明抽象类或抽象方法使用的关键字是？', c: 'abstract', w: ['interface', 'final', 'virtual', 'static'], e: '`abstract` 修饰抽象类或抽象方法。' },
          { q: 'Java 中表示单精度浮点型（32位）的关键字是？', c: 'float', w: ['double', 'long', 'short', 'real'], e: '单精度 `float`（32位），双精度 `double`（64位）。' },
          { q: 'Java 中用于存储单个字符的基本数据类型是？', c: 'char', w: ['String', 'byte', 'Character', 'short'], e: '`char` 是存储单个字符的基本数据类型，`String` 是引用类。' },
          { q: 'Java 中用于捕获并处理异常的代码块关键字组合是？', c: 'try - catch', w: ['if - else', 'throw - throws', 'switch - case', 'do - while'], e: '`try` 包裹可能出错的代码，`catch` 捕获处理对应异常。' },
          { q: '在类声明中引出要实现的接口的关键字是？', c: 'implements', w: ['extends', 'interface', 'import', 'throw'], e: '类继承父类用 `extends`，实现接口用 `implements`。' }
        ];
        const p = pick(pairs);
        const { options, answer } = makeUniqueOptions(p.c, p.w);
        return {
          id: nextId('KW'),
          chapter: 'L02',
          type: 'single',
          difficulty: 1,
          source: '随机生成器 · 高频关键字与类型 (真题填空 & 选择)',
          prompt: p.q,
          options,
          answer,
          explanation: p.e
        };
      }
    }
  ];

  window.JAVA_MCQ_GEN = {
    categories: GENERATORS.map((g) => ({ key: g.key, label: g.label, chapter: g.chapter })),

    generateOne(catKey = 'all') {
      if (catKey === 'all') {
        return pick(GENERATORS).build();
      }
      const g = GENERATORS.find((x) => x.key === catKey) || GENERATORS[0];
      return g.build();
    },

    generateBatch(count = 20, catKey = 'all') {
      const list = [];
      const seenStems = new Set();
      let tries = 0;
      while (list.length < count && tries < count * 8) {
        tries++;
        const q = this.generateOne(catKey);
        const sig = q.prompt + '|' + (q.code || '') + '|' + q.options[q.answer];
        if (!seenStems.has(sig) || tries > count * 5) {
          seenStems.add(sig);
          list.push(q);
        }
      }
      return list;
    },

    // Deterministic-per-seed or random option shuffler for any static MCQ question
    shuffleOptionsFor(q, seedNum) {
      if (q.type !== 'single' || !Array.isArray(q.options) || q.options.length <= 2) {
        return {
          options: q.options,
          answer: q.answer,
          origIndices: Array.isArray(q.options) ? q.options.map((_, i) => i) : []
        };
      }
      const indexed = q.options.map((text, origIdx) => ({ text, origIdx, isRight: origIdx === q.answer }));
      // Simple Mulberry32 PRNG keyed by seedNum + q.id hash so order stays stable during one render session
      let h = seedNum || 1;
      for (let i = 0; i < q.id.length; i++) h = Math.imul(31, h) + q.id.charCodeAt(i) | 0;
      let s = (h >>> 0) || 1;
      const nextRand = () => {
        s |= 0; s = (s + 0x6D2B79F5) | 0;
        let t = Math.imul(s ^ (s >>> 15), 1 | s);
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
      };
      for (let i = indexed.length - 1; i > 0; i--) {
        const j = Math.floor(nextRand() * (i + 1));
        [indexed[i], indexed[j]] = [indexed[j], indexed[i]];
      }
      return {
        options: indexed.map((x) => x.text),
        answer: indexed.findIndex((x) => x.isRight),
        origIndices: indexed.map((x) => x.origIdx)
      };
    }
  };
})();
