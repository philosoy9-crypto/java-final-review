(function () {
  const qs = [
    // ==================== L01 拓展强化 (+15 题：7单选 + 3填空 + 1判断 + 2阅读 + 2分级设计) ====================
    {
      id: 'L01-EX-01', chapter: 'L01', type: 'single', difficulty: 1,
      source: '第1讲 §2.1 · 强化拓展',
      prompt: '某台电脑仅安装了 JRE 而没有安装完整 JDK，下面哪项操作在这台电脑上【可以】正常完成？',
      options: [
        '使用 javac 编译一个全新的 Main.java 源文件',
        '使用 java 命令运行已经编译好的 Main.class 字节码文件',
        '使用 javadoc 生成 API HTML 文档',
        '同时编译并打包全新的 .java 工程源码'
      ],
      answer: 1,
      explanation: 'JRE（Java Runtime Environment）包含 JVM 和核心运行时类库，可运行已编译的 `.class` 字节码；但 `javac`、`javadoc` 等开发工具仅包含在 JDK 中。'
    },
    {
      id: 'L01-EX-02', chapter: 'L01', type: 'single', difficulty: 1,
      source: '第1讲 §3.2 · 强化拓展',
      prompt: '若当前目录下已成功编译生成 `Welcome.class`，在命令行启动该程序时输入 `java Welcome.class` 会出现什么结果？',
      options: [
        '正常输出运行结果，因为 .class 后缀可选',
        '运行失败：JVM 会把 Welcome.class 当成名为 Welcome 包下的 class 类而报找不到主类错误',
        '会自动重新编译 Welcome.java 后再运行',
        '会删除 Welcome.class 并重新生成'
      ],
      answer: 1,
      explanation: '`java` 启动命令接收的是“主类的全限定类名”（如 `java Welcome`），不能带 `.class` 后缀，否则会触发 `ClassNotFoundException` / 找不到或无法加载主类。'
    },
    {
      id: 'L01-EX-03', chapter: 'L01', type: 'single', difficulty: 2,
      source: '第1讲 §4.1 · 强化拓展',
      prompt: '关于 Java 的垃圾回收（GC）机制，下列说法最准确的是？',
      options: [
        '程序员必须像 C++ 一样手写 delete 或 free 释放每一个 new 出来的对象',
        'JVM 在运行时自动回收不再被引用的堆内存对象，降低了内存泄漏和悬空指针风险',
        '垃圾回收机制只适用于 int、double 等基本数据类型局部变量',
        '开启垃圾回收后，Java 程序绝对不可能发生内存不足（OutOfMemoryError）'
      ],
      answer: 1,
      explanation: 'Java 通过 JVM 自动垃圾回收管理堆中不可达对象，免除了手工 `free/delete`；但若程序持续持有大量无用对象引用，仍可能耗尽堆内存。'
    },
    {
      id: 'L01-EX-04', chapter: 'L01', type: 'single', difficulty: 1,
      source: '第1讲 §2.1.3 · 强化拓展',
      prompt: '下列哪一个 Java 平台版本专门面向智能卡、机顶盒、传感器等资源受限的嵌入式或早期移动设备？',
      options: ['Java SE', 'Java EE', 'Java ME', 'Java FX'],
      answer: 2,
      explanation: 'Java SE 面向标准桌面与核心 API，Java EE 面向企业级分布式服务，Java ME（Micro Edition）面向嵌入式和移动终端。'
    },
    {
      id: 'L01-EX-05', chapter: 'L01', type: 'single', difficulty: 2,
      source: '第1讲 §3.1 & §3.3 · 强化拓展',
      prompt: '源文件 `Campus.java` 中写了两个类：`class Helper {}` 和 `public class Campus { public static void main(String[] args) {} }`。关于编译与运行，下列说法【正确】的是？',
      options: [
        '编译报错，因为 Helper 没有写在独立文件 Helper.java 中',
        'javac Campus.java 会生成 Campus.class 与 Helper.class，运行入口命令为 java Campus',
        '只会生成一个合并字节码文件 Campus.class',
        '必须执行 java Helper 才能启动整个程序'
      ],
      answer: 1,
      explanation: '同一 `.java` 文件允许包含多个非 `public` 类与最多一个同名 `public` 类，编译时每个类各自生成一份 `.class` 字节码文件。'
    },
    {
      id: 'L01-EX-06', chapter: 'L01', type: 'single', difficulty: 2,
      source: '第1讲 §4.1 · 强化拓展',
      prompt: '为什么同一份 Java 代码在 32 位和 64 位不同操作系统上运行时，`int` 始终保持相同的取值范围？',
      options: [
        '因为所有操作系统底层 C 语言的 int 长度都强制统一为 16 位',
        '因为 Java 语言规范明确规定了每种基本数据类型的固定字节长度（如 int 恒为 4 字节 32 位），不随硬件平台变化',
        '因为 javac 会把所有 int 自动改写为 String 存储',
        '因为 JVM 运行时会把数值统一缩小到 byte 范围'
      ],
      answer: 1,
      explanation: '与 C/C++ 中 `int`/`long` 位宽依赖编译器与硬件平台不同，Java 明确固定了所有基本类型长度（`int` 恒为 32 位补码），极大增强了可移植性。'
    },
    {
      id: 'L01-EX-07', chapter: 'L01', type: 'single', difficulty: 2,
      source: '第1讲 §2.2 & §3.1 · 强化拓展',
      prompt: '下列哪一个 `main` 方法声明【不能】作为标准 Java 应用程序的启动入口？',
      options: [
        'public static void main(String[] args)',
        'public static void main(String args[])',
        'static public void main(String[] params)',
        'public void main(String[] args)'
      ],
      answer: 3,
      explanation: '入口 `main` 必须同时拥有 `public` 和 `static`（顺序可互换）、返回 `void`、形参为 `String[]`（形参名可自定）。缺少 `static` 时 JVM 无法在不创建实例的情况下直接启动。'
    },
    {
      id: 'L01-EX-08', chapter: 'L01', type: 'judge', difficulty: 1,
      source: '第1讲 §2.1 & §3.2 · 强化拓展',
      prompt: '判断正误：在 Windows 上用 `javac` 编译生成的 `.class` 字节码文件，直接复制到安装了兼容版本 JVM 的 Linux 机器上无需重新编译即可运行。',
      options: ['正确', '错误'],
      answer: 0,
      explanation: '正确。`.class` 字节码是面向 JVM 的平台无关中间格式，体现 Java“一次编译，到处运行”的特性。'
    },
    {
      id: 'L01-EX-09', chapter: 'L01', type: 'fill', difficulty: 1,
      source: '第1讲 §2.1 · 强化拓展',
      prompt: '【强化填空】在 JDK、JRE、JVM 三层架构中，既提供 `javac` 编译器等开发工具又包含运行环境的顶层开发工具包缩写为 ______。',
      expected: ['JDK', 'jdk'],
      displayAnswer: 'JDK',
      placeholder: '请输入你的答案',
      explanation: 'JDK（Java Development Kit）是完整的 Java 开发工具包，包含 JRE 与编译调试工具。'
    },
    {
      id: 'L01-EX-10', chapter: 'L01', type: 'fill', difficulty: 1,
      source: '第1讲 §3.2 · 强化拓展',
      prompt: '【强化填空】使用 `javac` 编译 `Report.java` 成功后，生成的字节码文件的扩展名是 ______（含点号或不含点号均可）。',
      expected: ['.class', 'class'],
      displayAnswer: '.class',
      placeholder: '请输入你的答案',
      explanation: 'Java 源文件后缀为 `.java`，编译后的字节码文件后缀为 `.class`。'
    },
    {
      id: 'L01-EX-11', chapter: 'L01', type: 'fill', difficulty: 1,
      source: '第1讲 §2.1.3 · 强化拓展',
      prompt: '【强化填空】在 Java 三大技术平台中，构成桌面应用和 Java 核心基础类库的标准版简称是 ______。',
      expected: ['Java SE', 'JavaSE', 'J2SE'],
      displayAnswer: 'Java SE',
      placeholder: '请输入你的答案',
      explanation: 'Java SE（Standard Edition）是整个 Java 平台的基础标准版。'
    },
    {
      id: 'L01-EX-12', chapter: 'L01', type: 'code_output', difficulty: 1,
      source: '第1讲 §3.1 · 强化拓展',
      prompt: '阅读下列入门输出程序，写出控制台实际打印的两行文本（注意 `print` 与 `println` 的区别，用 `/` 或换行分隔）：',
      code: 'public class Intro {\n    public static void main(String[] args) {\n        System.out.print("JDK>");\n        System.out.println("JRE");\n        System.out.println("JVM");\n    }\n}',
      expected: ['JDK>JRE\nJVM', 'JDK>JRE / JVM', 'JDK>JRE/JVM'],
      displayAnswer: 'JDK>JRE\nJVM',
      placeholder: '请输入输出结果（多行可换行或用 / 分隔）',
      trace: [
        '`System.out.print("JDK>")` 输出 `JDK>` 且不换行。',
        '`System.out.println("JRE")` 紧接在同一行输出 `JRE` 并换行，第一行完整为 `JDK>JRE`。',
        '`System.out.println("JVM")` 在第二行输出 `JVM`。'
      ],
      explanation: '`print` 输出后不换行，`println` 输出后自动追加换行符。'
    },
    {
      id: 'L01-EX-13', chapter: 'L01', type: 'code_output', difficulty: 2,
      source: '第1讲 §3.1 · 强化拓展',
      prompt: '已知在命令行执行 `java EchoArgs Java Final 2026`，写出下列程序输出的两行内容（用 `/` 或换行分隔）：',
      code: 'public class EchoArgs {\n    public static void main(String[] args) {\n        System.out.println(args.length);\n        System.out.println(args[0] + "-" + args[2]);\n    }\n}',
      expected: ['3\nJava-2026', '3 / Java-2026', '3/Java-2026'],
      displayAnswer: '3\nJava-2026',
      placeholder: '请输入输出结果（多行可换行或用 / 分隔）',
      trace: [
        '命令行在类名之后传入了 3 个参数：`args[0]="Java"`、`args[1]="Final"`、`args[2]="2026"`（注意类名本身不包含在 `args` 中！）。',
        '第一行输出 `args.length` 即 `3`。',
        '第二行拼接 `args[0] + "-" + args[2]` 输出 `Java-2026`。'
      ],
      explanation: '与 C 语言 `argv[0]` 为程序名不同，Java 的 `args[0]` 是跟在主类名之后的第一个命令行参数。'
    },
    {
      id: 'L01-EX-14', chapter: 'L01', type: 'design', difficulty: 1,
      points: 10,
      source: '第1讲 §3.1 · 主观编程（基础保底 10 分）',
      prompt: '【基础编程 · 10分】编写一个完整的可运行 Java 类 `WelcomeCard`，在标准入口 `main` 方法中依次分两行在控制台打印：\n第 1 行：`Java Ready`\n第 2 行：`JDK->JRE->JVM`',
      starterCode: 'public class WelcomeCard {\n    // 编写标准 main 方法并按要求打印两行文本\n}',
      checklist: [
        '类名拼写严格为 `public class WelcomeCard`',
        '入口签名完整正确：`public static void main(String[] args)`',
        '第 1 行输出精确为 `Java Ready`',
        '第 2 行输出精确为 `JDK->JRE->JVM`'
      ],
      referenceCode: 'public class WelcomeCard {\n    public static void main(String[] args) {\n        System.out.println("Java Ready");\n        System.out.println("JDK->JRE->JVM");\n    }\n}',
      explanation: '零失误基础题：确认 `public static void main(String[] args)` 四个关键词与大小写 `System.out.println` 完全准确。'
    },
    {
      id: 'L01-EX-15', chapter: 'L01', type: 'design', difficulty: 3,
      points: 20,
      source: '第1讲 §3.2–3.4 · 主观编程（综合进阶 20 分）',
      prompt: '【进阶编程 · 20分】编写类 `BuildReport`，实现静态方法 `public static String formatStage(String sourceName, int classCount)`，用于校验并格式化 `javac` 编译摘要：\n1. 若 `sourceName == null`、或 `sourceName` 不以 `".java"` 结尾、或 `classCount <= 0`，返回 `"Invalid source"`；\n2. 否则返回 `"javac " + sourceName + " -> " + classCount + " class files"`；\n3. 在 `main` 方法中调用 `formatStage("App.java", 2)` 并打印返回值。',
      starterCode: 'public class BuildReport {\n    public static String formatStage(String sourceName, int classCount) {\n        // 1. 先检查非法参数（null、非 .java 结尾、classCount <= 0）\n        // 2. 返回格式化字符串\n    }\n\n    public static void main(String[] args) {\n        System.out.println(formatStage("App.java", 2));\n    }\n}',
      checklist: [
        '方法签名正确：`public static String formatStage(String sourceName, int classCount)`',
        '短路判空在前：`sourceName == null || !sourceName.endsWith(".java") || classCount <= 0`',
        '非法时返回精确字符串 `"Invalid source"`',
        '合法时返回 `"javac " + sourceName + " -> " + classCount + " class files"`',
        '`main` 中调用并打印 `formatStage("App.java", 2)`'
      ],
      referenceCode: 'public class BuildReport {\n    public static String formatStage(String sourceName, int classCount) {\n        if (sourceName == null || !sourceName.endsWith(".java") || classCount <= 0) {\n            return "Invalid source";\n        }\n        return "javac " + sourceName + " -> " + classCount + " class files";\n    }\n\n    public static void main(String[] args) {\n        System.out.println(formatStage("App.java", 2));\n    }\n}',
      explanation: '这道进阶题将第 1 讲编译概念与防御性参数校验结合，特别注意 `sourceName == null` 必须写在 `!sourceName.endsWith(".java")` 之前防止空指针异常。'
    },

    // ==================== L02 拓展强化 (+15 题：7单选 + 3填空 + 1判断 + 2阅读 + 2分级设计) ====================
    {
      id: 'L02-EX-01', chapter: 'L02', type: 'single', difficulty: 1,
      source: '第2讲 §2.1 · 强化拓展',
      prompt: '关于 Java 中字符型 `char` 与整型 `int` 的转换，下列哪条语句可以通过编译并把字母 `\'A\'` 的编码（65）加 1 变成 `\'B\'`？',
      options: [
        'char c = \'A\'; c = c + 1;',
        'char c = \'A\'; c = (char) (c + 1);',
        'char c = "A"; c++;',
        'char c = \'A\'; int x = (boolean) c;'
      ],
      answer: 1,
      explanation: '`char` 参与算术运算 `c + 1` 时会自动提升为 `int`，赋回 `char` 必须显式强转 `(char) (c + 1)`（或者用复合赋值 `c += 1` / `c++`）。'
    },
    {
      id: 'L02-EX-02', chapter: 'L02', type: 'single', difficulty: 2,
      source: '第2讲 §3.3 & §3.1 · 强化拓展',
      prompt: '下列哪一个表达式在 Java 中计算结果等于 `2.5`？',
      options: [
        '(double) (5 / 2)',
        '5 / 2',
        '5.0 / 2',
        '(int) 5.0 / 2'
      ],
      answer: 2,
      explanation: 'A 选项先算整型 `5 / 2 = 2` 再转 `double` 得 `2.0`；B 和 D 均为整型除法得 `2`；只有 `5.0 / 2` 使操作数提升为 `double` 得 `2.5`。'
    },
    {
      id: 'L02-EX-03', chapter: 'L02', type: 'single', difficulty: 2,
      source: '第2讲 §3.4 · 强化拓展',
      prompt: '对于 `byte b = 10;`，为什么 `b += 5;` 可以正常编译，而 `b = b + 5;` 会编译失败？',
      options: [
        '因为 += 不支持 byte 类型',
        '因为 b + 5 自动提升为 int 不能直接赋回 byte，而复合赋值 b += 5 会由编译器隐式执行强制类型转换',
        '因为 5 是 double 类型',
        '因为 byte 变量一旦初始化就不能再修改'
      ],
      answer: 1,
      explanation: '`byte`/`short`/`char` 参与 `+` 运算会自动提升为 `int`；普通赋值 `b = b + 5` 需手动 `(byte)` 强转，而复合赋值 `b += 5` 隐含强转。'
    },
    {
      id: 'L02-EX-04', chapter: 'L02', type: 'single', difficulty: 1,
      source: '第2讲 §3.5.2 · 强化拓展',
      prompt: '执行 `int score = 75; String level = (score >= 60) ? "Pass" : "Fail";` 后，`level` 的值是？',
      options: ['"Pass"', '"Fail"', 'true', '编译报错'],
      answer: 0,
      explanation: '三目条件运算符 `条件 ? 值1 : 值2` 在 `score >= 60` 为 `true` 时取冒号前的值 `"Pass"`。'
    },
    {
      id: 'L02-EX-05', chapter: 'L02', type: 'single', difficulty: 2,
      source: '第2讲 §4.2 · 强化拓展',
      prompt: '执行下列 `switch` 代码片段后，最终输出的是？',
      code: 'int k = 2;\nint res = 0;\nswitch (k) {\n    case 1: res += 1;\n    case 2: res += 2;\n    case 3: res += 3; break;\n    default: res += 10;\n}\nSystem.out.println(res);',
      options: ['2', '5', '15', '6'],
      answer: 1,
      explanation: '`k == 2` 命中 `case 2` 执行 `res += 2`（res=2）；因缺少 `break` 继续贯穿执行 `case 3` 的 `res += 3`（res=5），遇到 `break` 退出，输出 `5`。'
    },
    {
      id: 'L02-EX-06', chapter: 'L02', type: 'single', difficulty: 1,
      source: '第2讲 §5 · 强化拓展',
      prompt: '关于增强 `for` 循环 `for (int v : arr)`，下列说法【正确】的是？',
      options: [
        '在循环体内执行 `v = 0;` 可以直接把数组 `arr` 中对应元素改写为 0',
        '它依次把数组元素的值拷贝到循环变量 `v` 中，修改 `v` 不会改变原数组内容',
        '它只能用于 `int[]`，不能用于 `String[]` 或 `Vector`',
        '它按从后向前的逆序遍历数组'
      ],
      answer: 1,
      explanation: '增强 `for` 每次迭代将当前元素赋给局部变量 `v`，若要修改数组对应位置元素必须使用下标普通 `for` 循环 `arr[i] = ...`。'
    },
    {
      id: 'L02-EX-07', chapter: 'L02', type: 'single', difficulty: 2,
      source: '第2讲 §5.2 · 强化拓展',
      prompt: '已知不规则二维数组 `int[][] tri = { {1}, {2, 3}, {4, 5, 6} };`，表达式 `tri.length + tri[2].length` 的值是？',
      options: ['5', '6', '9', '编译报错，Java 不允许各行长度不同'],
      answer: 1,
      explanation: 'Java 二维数组每行长度可以不同：`tri.length` 为行数 `3`，`tri[2].length` 为第 3 行 `{4, 5, 6}` 的长度 `3`，相加得 `6`。'
    },
    {
      id: 'L02-EX-08', chapter: 'L02', type: 'judge', difficulty: 1,
      source: '第2讲 §2.1 · 强化拓展',
      prompt: '判断正误：声明长整型常量 `long big = 3000000000L;` 时末尾的 `L`（或 `l`）不可省略，因为该数字超过了 `int` 的最大表示范围。',
      options: ['正确', '错误'],
      answer: 0,
      explanation: '正确。Java 整数字面量默认按 `int`（最大约 21.47 亿）解析，超过 `int` 范围的整数字面量必须加 `L` 后缀。'
    },
    {
      id: 'L02-EX-09', chapter: 'L02', type: 'fill', difficulty: 1,
      source: '第2讲 §2.1 · 强化拓展',
      prompt: '【强化填空】Java 中 64 位长整型基本数据类型的关键字是 ______。',
      expected: ['long'],
      displayAnswer: 'long',
      placeholder: '请输入你的答案',
      explanation: '四大整型按位宽从小到大为 `byte`(8)、`short`(16)、`int`(32)、`long`(64)。'
    },
    {
      id: 'L02-EX-10', chapter: 'L02', type: 'fill', difficulty: 1,
      source: '第2讲 §3.3.1 · 强化拓展',
      prompt: '【强化填空】在 Java 中，表达式 `-13 % 5` 的计算结果是 ______。',
      expected: ['-3'],
      displayAnswer: '-3',
      placeholder: '请输入你的答案',
      explanation: '`-13 / 5 == -2`，余数符号随被除数 `-13`，`-13 - (-2)*5 = -3`。'
    },
    {
      id: 'L02-EX-11', chapter: 'L02', type: 'fill', difficulty: 2,
      source: '第2讲 §3.6 · 强化拓展',
      prompt: '【强化填空】Java 中高位一律补 0 的无符号右移运算符由三个相同符号组成，写作 ______。',
      expected: ['>>>'],
      displayAnswer: '>>>',
      placeholder: '请输入你的答案',
      explanation: '`>>` 是带符号算术右移（补符号位），`>>>` 是无符号逻辑右移（高位恒补 0）。'
    },
    {
      id: 'L02-EX-12', chapter: 'L02', type: 'code_output', difficulty: 2,
      source: '第2讲 §4.4 · 强化拓展',
      prompt: '阅读下列包含 `continue` 与 `break` 的循环代码，写出最终输出的两个数字（用 `,` 分隔）：',
      code: 'int sum = 0;\nint steps = 0;\nfor (int i = 1; i <= 7; i++) {\n    if (i % 2 == 0) continue;\n    if (i > 5) break;\n    sum += i;\n    steps++;\n}\nSystem.out.println(sum + "," + steps);',
      expected: ['9,3', '9, 3'],
      displayAnswer: '9,3',
      placeholder: '请输入输出结果（多行可换行或用 / 分隔）',
      trace: [
        'i=1（奇，≤5）：sum=1, steps=1',
        'i=2（偶）：continue 跳过',
        'i=3（奇，≤5）：sum=4, steps=2',
        'i=4（偶）：continue 跳过',
        'i=5（奇，≤5）：sum=9, steps=3',
        'i=6（偶）：continue；i=7（奇，>5）：break 退出！输出 `9,3`。'
      ],
      explanation: '只有 1、3、5 累加到 `sum`（1+3+5=9），共 3 次有效步数。'
    },
    {
      id: 'L02-EX-13', chapter: 'L02', type: 'code_output', difficulty: 2,
      source: '第2讲 §3.5.1 · 强化拓展',
      prompt: '区分短路或 `||` 与非短路或 `|`，写出两行输出（用 `/` 或换行分隔）：',
      code: 'int a = 5;\nboolean r1 = (a > 0) || (++a > 10);\nSystem.out.println(a);\nboolean r2 = (a > 0) | (++a > 10);\nSystem.out.println(a);',
      expected: ['5\n6', '5 / 6', '5/6'],
      displayAnswer: '5\n6',
      placeholder: '请输入输出结果（多行可换行或用 / 分隔）',
      trace: [
        '`a > 0` 为 `true`，`||` 短路，右侧 `++a` 不执行，第一行输出 `5`。',
        '`|` 非短路，即使左侧为 `true` 仍计算右侧 `++a`，`a` 变为 `6`，第二行输出 `6`。'
      ],
      explanation: '`||` 左侧为真时立刻短路跳过右侧；`|` 始终计算两侧表达式。'
    },
    {
      id: 'L02-EX-14', chapter: 'L02', type: 'design', difficulty: 1,
      points: 15,
      source: '第2讲 §4–5 · 主观编程（基础保底 15 分）',
      prompt: '【基础编程 · 15分】编写静态方法 `public static int countEven(int[] nums)`，统计整型数组 `nums` 中所有偶数（`v % 2 == 0`，含 0 与负偶数）的个数。若数组为 `null` 或空数组则返回 `0`。\n例如：`{-4, 3, 0, 7, 8}` 应返回 `3`。',
      starterCode: 'public static int countEven(int[] nums) {\n    // 提示：先判 null，再初始化 count = 0 遍历计数\n}',
      checklist: [
        '方法签名正确：`public static int countEven(int[] nums)`',
        '防御 `nums == null` 返回 `0`',
        '初始化计数器 `int count = 0;`',
        '遍历数组并用 `if (v % 2 == 0)` 判断偶数（兼容负数与 0）后 `count++`',
        '循环外返回 `count`'
      ],
      referenceCode: 'public static int countEven(int[] nums) {\n    if (nums == null) {\n        return 0;\n    }\n    int count = 0;\n    for (int v : nums) {\n        if (v % 2 == 0) {\n            count++;\n        }\n    }\n    return count;\n}',
      explanation: '与真题 15 分数组题同源：把“求和”换成“偶数的个数”，牢记负偶数如 `-4 % 2 == 0` 也成立！'
    },
    {
      id: 'L02-EX-15', chapter: 'L02', type: 'design', difficulty: 3,
      points: 20,
      source: '第2讲 §5.2 · 主观编程（综合进阶 20 分）',
      prompt: '【进阶编程 · 20分】编写静态方法 `public static int sumRowMax(int[][] matrix)`，计算二维数组 `matrix` 中每一【非空行】的最大值之和。\n要求：\n1. 若 `matrix == null` 或无任何有效行，返回 `0`；\n2. 遇到某行为 `null` 或长度为 `0` 时跳过该行；\n3. 注意某行可能全部为负数（如 `{-9, -3, -5}` 的最大值为 `-3`，切勿把行最大值初始化为 `0`！）。\n例如：`{ {-5, -2}, {}, {4, 9, 1} }` 应返回 `-2 + 9 = 7`。',
      starterCode: 'public static int sumRowMax(int[][] matrix) {\n    // 1. 判空\n    // 2. 遍历每一行，跳过 null 或空行\n    // 3. 用 row[0] 初始化本行 max，找最大值并累加到 total\n}',
      checklist: [
        '方法签名正确：`public static int sumRowMax(int[][] matrix)`',
        '处理 `matrix == null` 以及行 `row == null || row.length == 0` 跳过',
        '每行最大值用 `int rowMax = row[0];` 初始化（而非 `0`，避免全负数行出错）',
        '内层循环更新 `if (row[j] > rowMax) rowMax = row[j];` 并累加 `total += rowMax;`',
        '返回总和 `total`'
      ],
      referenceCode: 'public static int sumRowMax(int[][] matrix) {\n    if (matrix == null) {\n        return 0;\n    }\n    int total = 0;\n    for (int[] row : matrix) {\n        if (row == null || row.length == 0) {\n            continue;\n        }\n        int rowMax = row[0];\n        for (int j = 1; j < row.length; j++) {\n            if (row[j] > rowMax) {\n                rowMax = row[j];\n            }\n        }\n        total += rowMax;\n    }\n    return total;\n}',
      explanation: '经典二维数组进阶题：核心防坑点有两个——跳过空行不越界、全负数行必须用首元素 `row[0]` 作为最大值初值！'
    },

    // ==================== L03 拓展强化 (+15 题：7单选 + 3填空 + 1判断 + 2阅读 + 2分级设计) ====================
    {
      id: 'L03-EX-01', chapter: 'L03', type: 'single', difficulty: 1,
      source: '第3讲 §2.1 · 强化拓展',
      prompt: '在面向对象概念中，关于“类（Class）”与“对象（Object）”的关系，最贴切的描述是？',
      options: [
        '类是具体的内存数据实例，对象是抽象模板',
        '类是描述同类事物共同属性和行为的蓝图模板，对象是依据该类创建的具体实例',
        '一个类最多只能创建一个对象',
        '创建对象时不会分配任何堆内存'
      ],
      answer: 1,
      explanation: '类是抽象模板，对象是类的具体实例化结果；同一个类可以 `new` 出任意多个独立对象。'
    },
    {
      id: 'L03-EX-02', chapter: 'L03', type: 'single', difficulty: 2,
      source: '第3讲 §2.4.2 · 强化拓展',
      prompt: '阅读下列类定义，在 `main` 中执行 `Box b = new Box();` 会怎样？',
      code: 'class Box {\n    int size;\n    Box(int size) {\n        this.size = size;\n    }\n}',
      options: [
        '编译运行正常，size 为 0',
        '编译报错：因为已定义了 Box(int)，系统不再自动提供默认无参构造方法 Box()',
        '编译通过，运行时抛出 NullPointerException',
        '自动把 size 设为 1'
      ],
      answer: 1,
      explanation: '只要显式声明了任意构造方法，编译器就不再生成默认无参构造；如需同时支持 `new Box()` 必须手动补写无参构造。'
    },
    {
      id: 'L03-EX-03', chapter: 'L03', type: 'single', difficulty: 2,
      source: '第3讲 §2.4.2 & 第5讲 §3.1 · 强化拓展',
      prompt: '在类 `Student` 的一个构造方法中，想要复用同类的另一个重载构造方法 `Student(String name, int age)`，正确写法与位置要求是？',
      options: [
        '在构造方法任意位置写 Student("Anon", 18);',
        '必须在构造方法的第一条语句写 this("Anon", 18);',
        '必须在构造方法最后一行写 this("Anon", 18);',
        '使用 new Student("Anon", 18); 即可给当前对象赋值'
      ],
      answer: 1,
      explanation: '构造方法内通过 `this(...)` 调用本类重载构造方法，且必须是该构造方法体的第一条语句。'
    },
    {
      id: 'L03-EX-04', chapter: 'L03', type: 'single', difficulty: 1,
      source: '第3讲 §1.2 & review-a §15 · 强化拓展',
      prompt: '如果把类的某个校验逻辑只写在 `setScore(int s)` 中，却在构造方法里直接写 `this.score = s;` 而跳过校验，会造成什么隐患？',
      options: [
        '没有任何问题，编译器会自动在构造方法里复制一份 if 校验',
        '外部可以通过 `new Exam(-50)` 绕过 setter 直接创建出状态非法的对象，破坏类不变量',
        '会导致编译失败',
        '会导致无法调用 getScore()'
      ],
      answer: 1,
      explanation: '封装不变量必须同时守住“构造方法入口”和“修改方法入口”，通常让构造方法直接调用受控的 `setScore(s)`。'
    },
    {
      id: 'L03-EX-05', chapter: 'L03', type: 'single', difficulty: 2,
      source: '第3讲 §2.3 · 强化拓展',
      prompt: '阅读下列方法参数传递代码，执行结束后 `x` 和 `p.val` 的值分别是？',
      code: 'class Holder { int val = 10; }\nstatic void change(int a, Holder h) {\n    a = 99;\n    h.val = 99;\n}\n// main 中：\nint x = 10;\nHolder p = new Holder();\nchange(x, p);',
      options: [
        'x = 99, p.val = 99',
        'x = 10, p.val = 99',
        'x = 99, p.val = 10',
        'x = 10, p.val = 10'
      ],
      answer: 1,
      explanation: 'Java 全部采用值传递：基本类型 `x` 传值副本，修改形参 `a` 不影响 `x`；引用类型 `p` 传引用地址副本，通过该引用修改对象字段 `h.val` 会反映到原对象上。'
    },
    {
      id: 'L03-EX-06', chapter: 'L03', type: 'single', difficulty: 1,
      source: '第3讲 §2.4 · 强化拓展',
      prompt: '执行 `Book a = new Book("Java"); Book b = a; b.setTitle("JVM");` 后，`a.getTitle()` 返回？',
      options: ['"Java"', '"JVM"', 'null', '抛出异常'],
      answer: 1,
      explanation: '`b = a` 复制的是对象引用，两个变量指向堆中同一个 `Book` 对象，通过 `b` 修改内容后通过 `a` 读取也会看到 `"JVM"`。'
    },
    {
      id: 'L03-EX-07', chapter: 'L03', type: 'single', difficulty: 2,
      source: '第3讲 §2.4.2 · 强化拓展',
      prompt: '下列关于 `null` 引用的说法，哪一项是【正确】的？',
      options: [
        '`null` 可以赋给任何基本数据类型变量，如 `int x = null;`',
        '`null` 表示引用变量当前不指向任何对象，可以赋给任意引用类型变量',
        '对 `null` 调用实例方法会自动返回 `0`',
        '`String s = null;` 与 `String s = "";` 完全等价'
      ],
      answer: 1,
      explanation: '`null` 只能赋给引用类型（类、接口、数组），不能赋给基本类型；`""` 是长度为 0 的真实字符串对象，与 `null` 不同。'
    },
    {
      id: 'L03-EX-08', chapter: 'L03', type: 'judge', difficulty: 1,
      source: '第3讲 §2.4.2 · 强化拓展',
      prompt: '判断正误：构造方法可以使用 `public`、`protected`、`private` 或默认包级访问修饰符，但不能声明任何返回类型（包括 `void`）。',
      options: ['正确', '错误'],
      answer: 0,
      explanation: '正确。构造方法允许使用 4 种访问控制符（例如单例模式常用 `private` 构造），但绝对不能写返回类型。'
    },
    {
      id: 'L03-EX-09', chapter: 'L03', type: 'fill', difficulty: 1,
      source: '第3讲 §2.4.2 · 强化拓展',
      prompt: '【强化填空】Java 中若一个类没有手写任何构造方法，编译器会自动提供一个无参数的默认构造方法；一旦手写了带参构造方法，默认无参构造方法将 ______（填“保留”或“消失”）。',
      expected: ['消失', '不再生成', '不存在'],
      displayAnswer: '消失',
      placeholder: '请输入你的答案',
      explanation: '自定义任意构造方法后，编译器不再自动合成默认无参构造。'
    },
    {
      id: 'L03-EX-10', chapter: 'L03', type: 'fill', difficulty: 1,
      source: '第3讲 §1.2 & review-a §15 · 强化拓展',
      prompt: '【强化填空】在 `setTarget(int value)` 等受控修改方法中，遇到超出合法范围的非法实参时，标准库最常抛出的运行时异常类名是 ______。',
      expected: ['IllegalArgumentException', 'java.lang.IllegalArgumentException'],
      displayAnswer: 'IllegalArgumentException',
      placeholder: '请输入你的答案',
      explanation: '`IllegalArgumentException` 专门用于表示方法接收到了非法或不合适的参数。'
    },
    {
      id: 'L03-EX-11', chapter: 'L03', type: 'fill', difficulty: 1,
      source: '第3讲 §2.4 · 强化拓展',
      prompt: '【强化填空】若仅写 `Account a;` 而未用 `new` 实例化，且将其作为类的成员变量，则该引用变量的初始默认值是 ______。',
      expected: ['null'],
      displayAnswer: 'null',
      placeholder: '请输入你的答案',
      explanation: '所有引用类型成员变量的默认值都是 `null`。'
    },
    {
      id: 'L03-EX-12', chapter: 'L03', type: 'code_output', difficulty: 2,
      source: '第3讲 §2.4.2 · 强化拓展',
      prompt: '阅读下列包含 `this(...)` 构造方法链的代码，写出控制台输出的结果：',
      code: 'class Lamp {\n    int level;\n    Lamp() {\n        this(3);\n    }\n    Lamp(int level) {\n        this.level = level;\n    }\n}\npublic class Main {\n    public static void main(String[] args) {\n        Lamp a = new Lamp();\n        Lamp b = new Lamp(5);\n        System.out.println(a.level + "," + b.level);\n    }\n}',
      expected: ['3,5', '3, 5'],
      displayAnswer: '3,5',
      placeholder: '请输入输出结果（多行可换行或用 / 分隔）',
      trace: [
        '`new Lamp()` 调用无参构造，首行 `this(3)` 转发给有参构造，把 `a.level` 初始化为 `3`。',
        '`new Lamp(5)` 直接把 `b.level` 初始化为 `5`。',
        '输出 `3,5`。'
      ],
      explanation: '通过 `this(...)` 可以让无参构造为对象提供默认参数值，避免重复初始化代码。'
    },
    {
      id: 'L03-EX-13', chapter: 'L03', type: 'code_output', difficulty: 2,
      source: '第3讲 §1.2 · 强化拓展',
      prompt: '阅读下列带封装拦截的代码，写出输出的两个整数（用 `,` 分隔）：',
      code: 'class Counter {\n    private int n;\n    Counter(int init) { setN(init); }\n    void setN(int v) {\n        if (v < 0) return;\n        this.n = v;\n    }\n    int getN() { return n; }\n}\npublic class Main {\n    public static void main(String[] args) {\n        Counter c = new Counter(8);\n        c.setN(-5);\n        int first = c.getN();\n        c.setN(12);\n        System.out.println(first + "," + c.getN());\n    }\n}',
      expected: ['8,12', '8, 12'],
      displayAnswer: '8,12',
      placeholder: '请输入输出结果（多行可换行或用 / 分隔）',
      trace: [
        '构造 `new Counter(8)` 后 `n = 8`。',
        '`c.setN(-5)` 因 `-5 < 0` 提前 `return`，`n` 保持原值 `8`，`first = 8`。',
        '`c.setN(12)` 合法更新 `n = 12`，最终输出 `8,12`。'
      ],
      explanation: '在赋值前拦截非法参数能保证原合法状态不被破坏。'
    },
    {
      id: 'L03-EX-14', chapter: 'L03', type: 'design', difficulty: 1,
      points: 15,
      source: '第3讲 §2.4 · 主观编程（基础保底 15 分）',
      prompt: '【基础编程 · 15分】设计一个矩形类 `Rectangle`：\n1. 声明两个私有字段 `private double width;` 和 `private double height;`；\n2. 提供带参构造方法 `public Rectangle(double width, double height)` 初始化宽高；\n3. 提供 `public double area()` 返回面积（`width * height`），提供 `public double perimeter()` 返回周长（`2 * (width + height)`）。',
      starterCode: 'class Rectangle {\n    // 1. 声明私有字段 width 和 height\n\n    // 2. 构造方法\n\n    // 3. area() 与 perimeter() 方法\n}',
      checklist: [
        '字段使用 `private double width;` 与 `private double height;`',
        '构造方法 `public Rectangle(double width, double height)` 用 `this.width = width; this.height = height;` 初始化',
        '`public double area()` 返回 `width * height`',
        '`public double perimeter()` 返回 `2 * (width + height)`'
      ],
      referenceCode: 'class Rectangle {\n    private double width;\n    private double height;\n\n    public Rectangle(double width, double height) {\n        this.width = width;\n        this.height = height;\n    }\n\n    public double area() {\n        return width * height;\n    }\n\n    public double perimeter() {\n        return 2 * (width + height);\n    }\n}',
      explanation: '最经典的面向对象入门类设计：私有字段 + 同名构造（无返回类型）+ 实例方法计算返回值。'
    },
    {
      id: 'L03-EX-15', chapter: 'L03', type: 'design', difficulty: 3,
      points: 20,
      source: '第3讲 §1.2 & review-a §15, §36 · 主观编程（综合进阶 20 分）',
      prompt: '【进阶编程 · 20分】设计强封装银行卡类 `BankCard`：\n1. 私有字段 `owner`（`String`）和 `balance`（`double`）；\n2. 构造方法 `public BankCard(String owner, double initial)`：若 `initial < 0` 抛 `IllegalArgumentException`，否则保存 `owner` 和 `balance`；\n3. 存款方法 `public void deposit(double amount)`：若 `amount <= 0` 抛 `IllegalArgumentException`，否则 `balance += amount`；\n4. 取款方法 `public void withdraw(double amount)`：若 `amount <= 0 || amount > balance` 抛 `IllegalArgumentException`（余额不变），否则 `balance -= amount`；\n5. 提供 `public String getOwner()` 与 `public double getBalance()`。',
      starterCode: 'class BankCard {\n    private String owner;\n    private double balance;\n\n    public BankCard(String owner, double initial) {\n        // 检查 initial < 0 并初始化\n    }\n\n    public void deposit(double amount) {\n        // 检查 amount <= 0 后增加余额\n    }\n\n    public void withdraw(double amount) {\n        // 检查 amount <= 0 || amount > balance 后扣款\n    }\n\n    public String getOwner() { return owner; }\n    public double getBalance() { return balance; }\n}',
      checklist: [
        '`owner` 与 `balance` 均为 `private`',
        '构造方法在 `initial < 0` 时抛 `IllegalArgumentException`',
        '`deposit` 在 `amount <= 0` 时抛 `IllegalArgumentException`，合法时累加',
        '`withdraw` 在 `amount <= 0 || amount > balance` 时抛 `IllegalArgumentException` 且不改动原余额',
        '提供 `getOwner()` 与 `getBalance()`'
      ],
      referenceCode: 'class BankCard {\n    private String owner;\n    private double balance;\n\n    public BankCard(String owner, double initial) {\n        if (initial < 0) {\n            throw new IllegalArgumentException("初始余额不能为负");\n        }\n        this.owner = owner;\n        this.balance = initial;\n    }\n\n    public void deposit(double amount) {\n        if (amount <= 0) {\n            throw new IllegalArgumentException("存款金额必须大于 0");\n        }\n        this.balance += amount;\n    }\n\n    public void withdraw(double amount) {\n        if (amount <= 0 || amount > balance) {\n            throw new IllegalArgumentException("取款金额非法或余额不足");\n        }\n        this.balance -= amount;\n    }\n\n    public String getOwner() {\n        return owner;\n    }\n\n    public double getBalance() {\n        return balance;\n    }\n}',
      explanation: '这道进阶题完整覆盖“构造校验 + 业务方法前置断言 + 拒绝非法操作保持原状态不变”的期末高分封装范式！'
    }
  ];

  window.JAVA_REVIEW_DATA.questions.push(...qs);
})();
