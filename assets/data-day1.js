(function () {
  const qs = [
    // ==================== L01 (8 题) ====================
    {
      id: 'L01-01',
      chapter: 'L01',
      type: 'single',
      difficulty: 1,
      source: '第1讲 §2.1 & review-a §2',
      prompt: '关于 JDK、JRE 与 JVM 三者的概念与包含关系，下列哪项表述最准确？',
      options: [
        'JDK 包含 JRE，JRE 包含 JVM；JDK 面向开发并提供 javac 编译器等工具',
        'JVM 包含 JRE，JRE 包含 JDK；JVM 负责将 .java 编译为 .class',
        'JRE 面向开发，提供 javac 编译器，但不能运行 Java 程序',
        'JDK 与 JVM 完全等价，只用于解释执行字节码'
      ],
      answer: 0,
      explanation: '教材与复习课件明确指出概念层次为 JDK → JRE → JVM：JDK 面向开发，提供 javac 等工具并包含运行环境；JRE 是运行环境；JVM 负责执行字节码。'
    },
    {
      id: 'L01-02',
      chapter: 'L01',
      type: 'single',
      difficulty: 1,
      source: '第1讲 §3.2 & review-a §2',
      prompt: '在命令行中将 `Hello.java` 编译并运行，正确的命令顺序是？',
      options: [
        'java Hello.java → javac Hello',
        'javac Hello.java → java Hello',
        'javac Hello → java Hello.class',
        'javac Hello.class → java Hello.java'
      ],
      answer: 1,
      explanation: '先用 `javac Hello.java` 将源文件编译为字节码 `Hello.class`，再用 `java Hello`（传递主类名，不带 `.class` 后缀）启动程序。'
    },
    {
      id: 'L01-03',
      chapter: 'L01',
      type: 'judge',
      difficulty: 1,
      source: 'review-a §2',
      prompt: '判断正误：使用 `java` 命令运行已经生成的 `.class` 字节码文件时，JVM 会先把它重新编译回 `.java` 源文件再执行。',
      options: ['正确', '错误'],
      answer: 1,
      explanation: '错误。`javac` 把 `.java` 编译成 `.class` 字节码，运行 `.class` 时由 JVM 直接加载并执行字节码，无需重新编译成 `.java`。'
    },
    {
      id: 'L01-04',
      chapter: 'L01',
      type: 'single',
      difficulty: 1,
      source: '第1讲 §2.1.2 & §4',
      prompt: 'Java 程序能够实现“一次编译，到处运行”（平台无关性）的关键机制是什么？',
      options: [
        'Java 源代码直接由操作系统内核运行',
        'javac 将程序直接编译为所有 CPU 通用的机器码',
        '源文件编译为与平台无关的字节码，由不同平台上的 JVM 负责执行',
        'Java 不支持任何与操作系统交互的输入输出操作'
      ],
      answer: 2,
      explanation: 'JVM 屏蔽了底层操作系统和硬件差异，Java 程序只需生成在 JVM 上运行的字节码（`.class`），即可在不同平台的 JVM 上运行。'
    },
    {
      id: 'L01-05',
      chapter: 'L01',
      type: 'single',
      difficulty: 1,
      source: '第1讲 §3.3 & §3.4',
      prompt: '源文件 `MyApplication2.java` 中定义了 `public class MyApplication2` 和另一个非 public 类 `class UserClass`，执行 `javac MyApplication2.java` 成功后会生成哪些字节码文件？',
      options: [
        '仅生成 MyApplication2.class',
        '生成 MyApplication2.class 和 UserClass.class 两个文件',
        '生成一个合并后的 Application.class',
        '编译报错，一个 .java 文件中只能定义一个类'
      ],
      answer: 1,
      explanation: '一个 `.java` 源文件可以定义多个类（但最多只能有一个 `public` 类），编译时会为每个类各自生成一个对应的 `.class` 字节码文件。'
    },
    {
      id: 'L01-06',
      chapter: 'L01',
      type: 'single',
      difficulty: 1,
      source: '第1讲 §2.1.3',
      prompt: '主要用于企业级分布式网络程序（如 Servlet、JSP、电商/ERP 系统）开发的 Java 平台版本是？',
      options: ['Java SE', 'Java EE', 'Java ME', 'JSDK Lite'],
      answer: 1,
      explanation: 'Java SE 提供核心类库与桌面基础；Java EE 面向企业级分布式应用；Java ME 面向移动与嵌入式设备。'
    },
    {
      id: 'L01-07',
      chapter: 'L01',
      type: 'single',
      difficulty: 2,
      source: '第1讲 §4.1',
      prompt: '与 C 和 C++ 相比，关于 Java 语言特点的说法，下列哪一项是【错误】的？',
      options: [
        'Java 没有指针操作，并具有自动垃圾回收（GC）机制',
        'Java 的基本数据类型在不同平台上分配固定长度，增强了可移植性',
        'Java 没有 goto 跳转语句，用包管理替代了 C/C++ 的头文件',
        'Java 支持类的多重继承，并支持 C 语言风格的结构体和编译预处理'
      ],
      answer: 3,
      explanation: 'Java 不支持类的多重继承（改用接口多实现），也不支持结构体（struct）、共用体（union）和编译预处理。'
    },
    {
      id: 'L01-08',
      chapter: 'L01',
      type: 'single',
      difficulty: 2,
      source: '第1讲 §2.3.2 & 第12讲 §2.5',
      prompt: '在命令行运行依赖第三方 JAR（如 `mysql-connector-j.jar`）的 Java 类时，使用 `-cp` 指定多个类路径条目，Windows 与 Linux/macOS 的路径分隔符分别是？',
      options: [
        'Windows 用分号 `;`，Linux/macOS 用冒号 `:`',
        'Windows 用冒号 `:`，Linux/macOS 用分号 `;`',
        '两者都必须用逗号 `,`',
        '两者都必须用斜杠 `/`'
      ],
      answer: 0,
      explanation: '课件第 1 讲与第 12 讲均提示：类路径 `-cp` 在 Linux/macOS 中以冒号 `:` 分隔（如 `.:mysql-connector-j.jar`），在 Windows 中以分号 `;` 分隔（如 `.;mysql-connector-j.jar`）。'
    },

    // ==================== L02 (14 题) ====================
    {
      id: 'L02-01',
      chapter: 'L02',
      type: 'single',
      difficulty: 1,
      source: '第2讲 §2.2 & review-a §4',
      prompt: '下面哪一个可以作为合法的 Java 变量名（标识符）？',
      options: ['total2', '2total', 'total-count', 'total#1'],
      answer: 0,
      explanation: 'Java 标识符只能由字母、数字、下划线 `_` 和美元符号 `$` 组成，且不能以数字开头，不能包含连字符 `-`、空格或 `#`。`total2` 合法。'
    },
    {
      id: 'L02-02',
      chapter: 'L02',
      type: 'single',
      difficulty: 1,
      source: '第2讲 §1.4.7 & review-a §3',
      prompt: '某源文件中单独声明了 `public class LibraryCard { ... }`，它的标准文件名应当是？',
      options: ['librarycard.java', 'LibraryCard.java', 'Main.java', '任意以 .java 结尾的文件名'],
      answer: 1,
      explanation: '`public` 类的类名必须与其所在源文件去掉 `.java` 后的文件名完全一致，且 Java 严格区分大小写，因此必须为 `LibraryCard.java`。'
    },
    {
      id: 'L02-03',
      chapter: 'L02',
      type: 'single',
      difficulty: 2,
      source: '第2讲 §1.4 课堂思考与结论',
      prompt: '关于 Java 源文件与“主类”的规则，下列哪项说法是【正确】的？',
      options: [
        '一个 .java 文件中可以定义多个 public 类，只要文件名与其中一个相同即可',
        '只要一个类里写了 main 方法，它就一定是该程序的唯一主类',
        '一个 .java 文件中可以没有任何 public 类，此时源文件可任意命名',
        '没有 public 修饰的类一定无法用 java 命令作为程序入口运行'
      ],
      answer: 2,
      explanation: '每个 `.java` 最多一个 `public` 类；可以没有 `public` 类，此时文件可任意命名。同文件中多个类都可含 `main`，但每次运行由 `java 类名` 指定的入口类才是主类。'
    },
    {
      id: 'L02-04',
      chapter: 'L02',
      type: 'single',
      difficulty: 1,
      source: '第2讲 §2.1 & review-a §6',
      prompt: '关于 Java 的数据类型，下列说法哪一项是【正确】的？',
      options: [
        'String 属于 Java 的八种基本数据类型之一',
        'boolean 类型可以用整数 0 表示假、1 表示真并直接用于 if 条件',
        'Java 中未加后缀的小数字面量（如 3.14）默认属于 double 类型',
        'float f = 3.14; 可以直接通过编译，无需加 F 后缀或强转'
      ],
      answer: 2,
      explanation: '八种基本类型是 `byte/short/int/long/float/double/char/boolean`。`String` 是引用类型；`boolean` 仅取 `true/false` 不能用数字；小数默认 `double`，赋给 `float` 需加 `f/F`。'
    },
    {
      id: 'L02-05',
      chapter: 'L02',
      type: 'single',
      difficulty: 1,
      source: '第2讲 §3.1.2',
      prompt: '阅读下列代码片段，编译时会发生什么？',
      code: 'byte myByte = 10;\nint myInteger = -1;\nmyInteger = myByte;\nmyByte = myInteger;',
      options: [
        '编译运行正常，myByte 变为 -1',
        '第 3 行编译报错，byte 不能自动转为 int',
        '第 4 行编译报错，int 转 byte 可能损失精度，必须强制类型转换 (byte) myInteger',
        '编译通过，但运行时抛出 ArithmeticException'
      ],
      answer: 2,
      explanation: '低精度到高精度（`byte → int`）可自动转换；但高精度到低精度（`int → byte`）会触发编译错误 `possible lossy conversion`，必须显式强转 `(byte) myInteger`。'
    },
    {
      id: 'L02-06',
      chapter: 'L02',
      type: 'code_output',
      difficulty: 2,
      source: '第2讲 §3.2',
      prompt: '请写出下面两行代码在控制台依次输出的结果（两行之间用 `/` 或换行分隔）：',
      code: 'System.out.println("===" + 100 + 200);\nSystem.out.println(100 + 200 + "===");',
      expected: ['===100200\n300===', '===100200 / 300===', '===100200/300==='],
      displayAnswer: '===100200\n300===',
      placeholder: '请输入输出结果（多行可换行或用 / 分隔）',
      trace: [
        '第 1 行：`+` 从左向右结合，`"===" + 100` 先做字符串拼接得到 `"===100"`，再拼 `200` 得到 `"===100200"`。',
        '第 2 行：左侧 `100 + 200` 两边均为 `int`，先做数值加法得到 `300`，再与 `"==="` 拼接得到 `"300==="`。'
      ],
      explanation: 'Java 中 `+` 从左到右求值：只要左侧已经出现 `String`，后续 `+` 都按字符串拼接处理；若前面全是数值，则先做算术加法。'
    },
    {
      id: 'L02-07',
      chapter: 'L02',
      type: 'code_output',
      difficulty: 2,
      source: '第2讲 §3.3.1 & review-a §6',
      prompt: '请写出以下四条输出语句的结果（用 `/` 或换行分隔 4 个数字）：',
      code: 'System.out.println(47 / 15);\nSystem.out.println(47 % 15);\nSystem.out.println(-7 / 3);\nSystem.out.println(-7 % 3);',
      expected: ['3\n2\n-2\n-1', '3 / 2 / -2 / -1', '3/2/-2/-1', '3 2 -2 -1'],
      displayAnswer: '3\n2\n-2\n-1',
      placeholder: '请输入输出结果（多行可换行或用 / 分隔）',
      trace: [
        '47 / 15 = 3（整型相除向零截断）',
        '47 % 15 = 2（47 = 3 * 15 + 2）',
        '-7 / 3 = -2（Java 向零截断，不同于 Python 的向下取整 -3）',
        '-7 % 3 = -1（余数符号与被除数 -7 保持一致，满足 -7 == (-2)*3 + (-1)）'
      ],
      explanation: 'Java 整数除法向零截断，取余 `%` 的结果符号始终与被除数（左侧操作数）一致。'
    },
    {
      id: 'L02-08',
      chapter: 'L02',
      type: 'code_output',
      difficulty: 2,
      source: 'review-a §7',
      prompt: '写出下列代码的精确输出结果：',
      code: 'int left = 7;\nint right = 1;\nint total = ++left + right++;\nSystem.out.println(left + "," + right + "," + total);',
      expected: ['8,2,9', '8, 2, 9'],
      displayAnswer: '8,2,9',
      placeholder: '请输入输出结果（多行可换行或用 / 分隔）',
      trace: [
        '`++left` 先将 `left` 从 7 自增为 8，并交出新值 8。',
        '`right++` 先交出旧值 1 参与加法，再将 `right` 从 1 更新为 2。',
        '`total = 8 + 1 = 9`。',
        '最终输出 `8,2,9`。'
      ],
      explanation: '前置自增 `++x` 先加 1 再参与运算，后置自增 `x++` 先用旧值参与运算再加 1。'
    },
    {
      id: 'L02-09',
      chapter: 'L02',
      type: 'code_output',
      difficulty: 2,
      source: '第2讲 §3.3.2 & review-a §30',
      prompt: '写出下面这段高频易错代码的输出结果：',
      code: 'int j = 0;\nfor (int i = 0; i < 100; i++) {\n    j = j++;\n}\nSystem.out.println(j);',
      expected: ['0'],
      displayAnswer: '0',
      placeholder: '请输入输出结果（多行可换行或用 / 分隔）',
      trace: [
        '每轮计算右侧 `j++` 时：先取出旧值 0 作为表达式结果暂存，再将 `j` 自增为 1。',
        '随后执行赋值 `j = (暂存的旧值 0)`，最后一次写入把 0 覆盖回 `j`。',
        '循环 100 次后，`j` 依然是 0。若改为单独语句 `j++;`，结果才是 100。'
      ],
      explanation: '`j = j++` 是本课程与期末复习课件反复强调的经典陷阱：后置自增产生旧值，而最后的赋值把旧值写回同一变量，抵消了自增效果。'
    },
    {
      id: 'L02-10',
      chapter: 'L02',
      type: 'code_output',
      difficulty: 2,
      source: '第2讲 §3.5.1',
      prompt: '写出下列两段代码分别输出的 `x` 和 `y`（两行用 `/` 或换行分隔，格式如 `3,5 / 4,4`）：',
      code: 'int x = 3, y = 5;\nboolean b1 = x > y && x++ == y--;\nSystem.out.println(x + "," + y);\n\nx = 3; y = 5;\nboolean b2 = x > y & x++ == y--;\nSystem.out.println(x + "," + y);',
      expected: ['3,5\n4,4', '3,5 / 4,4', '3,5/4,4', '3, 5 / 4, 4'],
      displayAnswer: '3,5\n4,4',
      placeholder: '请输入输出结果（多行可换行或用 / 分隔）',
      trace: [
        '第 1 段：`&&` 是简洁（短路）与，`x > y`（3 > 5）为 false，右侧 `x++ == y--` 直接被跳过，故 `x=3, y=5`。',
        '第 2 段：`&` 是非简洁（非短路）与，尽管 `x > y` 为 false，仍会执行右侧 `x++ == y--`，故 `x=4, y=4`。'
      ],
      explanation: '逻辑运算符中 `&&`、`||` 具有短路特性，左侧已确定结果时右侧不求值；而 `&`、`|` 两侧都会执行。'
    },
    {
      id: 'L02-11',
      chapter: 'L02',
      type: 'single',
      difficulty: 2,
      source: '第2讲 §3.6',
      prompt: '对于负整型变量 `int b = -17;`，`b >> 2` 与 `b >>> 2` 的核心区别在于？',
      options: [
        '>> 左边空位补符号位 1（仍为负数），>>> 左边空位一律补 0（变为正数）',
        '>> 左边空位补 0，>>> 左边空位补符号位 1',
        '两者对负数运算结果完全相同',
        '>>> 不能用于 int 类型，只能用于 boolean 类型'
      ],
      answer: 0,
      explanation: '`>>` 是带符号算术右移，高位补原符号位（负数补 1，`-17 >> 2 == -5`）；`>>>` 是无符号右移，高位一律补 0（`-17 >>> 2 == 1073741819`）。'
    },
    {
      id: 'L02-12',
      chapter: 'L02',
      type: 'code_output',
      difficulty: 1,
      source: '第2讲 §4.3 & review-a §8',
      prompt: '写出下面代码的输出结果：',
      code: 'int presses = 0;\ndo {\n    presses++;\n} while (presses < 0);\nSystem.out.println(presses);',
      expected: ['1'],
      displayAnswer: '1',
      placeholder: '请输入输出结果（多行可换行或用 / 分隔）',
      trace: [
        '进入 `do` 循环体，先执行 `presses++`，此时 `presses` 变为 1。',
        '判断条件 `presses < 0`（1 < 0）为 false，循环终止。',
        '输出 `1`。'
      ],
      explanation: '`do-while` 先执行一次循环体，再判断循环条件，因此无论条件初始是否为真，循环体至少执行一次。'
    },
    {
      id: 'L02-13',
      chapter: 'L02',
      type: 'single',
      difficulty: 1,
      source: '第2讲 §4.4 & review-a §8',
      prompt: '在 `for (int i = 0; i < 5; i++)` 循环体中执行 `continue;` 语句后，程序的下一步行为是？',
      options: [
        '直接退出整个 for 循环，不再执行任何迭代',
        '跳过本轮循环体剩余语句，但仍会执行更新表达式 i++，再判断 i < 5',
        '跳过本轮剩余语句并跳过 i++，直接重新判断 i < 5 导致死循环',
        '直接结束当前所在方法并返回'
      ],
      answer: 1,
      explanation: '`continue` 只跳到本轮循环体末尾，在 `for` 循环中依然会执行更新表达式 `i++`；而 `break` 才直接退出当前循环。'
    },
    {
      id: 'L02-14',
      chapter: 'L02',
      type: 'code_output',
      difficulty: 1,
      source: '第2讲 §5 & review-a §9',
      prompt: '写出以下二维数组代码的 3 行输出（用 `/` 或换行分隔）：',
      code: 'int[][] shelves = new int[3][2];\nSystem.out.println(shelves.length);\nSystem.out.println(shelves[1].length);\nSystem.out.println(shelves[2][1]);',
      expected: ['3\n2\n0', '3 / 2 / 0', '3/2/0', '3 2 0'],
      displayAnswer: '3\n2\n0',
      placeholder: '请输入输出结果（多行可换行或用 / 分隔）',
      trace: [
        '`shelves` 有 3 行，故 `shelves.length == 3`。',
        '每行长度为 2，故 `shelves[1].length == 2`。',
        '`new int[3][2]` 自动将所有元素初始化为默认值 0，合法最大下标为 `[2][1]`，值为 `0`。'
      ],
      explanation: '二维数组可视作由行数组组成的数组：`a.length` 看行数，`a[i].length` 看第 `i` 行的长度，`int` 数组元素默认值为 0。'
    },

    // ==================== L03 (8 题) ====================
    {
      id: 'L03-01',
      chapter: 'L03',
      type: 'single',
      difficulty: 1,
      source: '第3讲 §1.2 & review-a §15',
      prompt: '面向对象编程中，“封装”把类的核心状态与合法性规则保护起来，其最规范的 Java 实现方式是？',
      options: [
        '将所有字段声明为 public，在注释里提醒调用者不要乱改',
        '将字段声明为 private，仅通过构造方法与受控方法在赋值前检验不变量',
        '把所有字段设为 static 并在 main 方法中统一修改',
        '先允许写入非法值，再在 toString() 中把非法值改成 0'
      ],
      answer: 1,
      explanation: '封装通过 `private` 阻止外部直接篡改内部字段，并在构造方法及修改方法赋值前拦截非法输入，保证对象状态始终合法。'
    },
    {
      id: 'L03-02',
      chapter: 'L03',
      type: 'single',
      difficulty: 1,
      source: '第3讲 §1.1',
      prompt: '课件第 3 讲将“抽象”划分为哪两种基本类型？',
      options: [
        '过程抽象 与 数据抽象',
        '静态抽象 与 动态抽象',
        '编译抽象 与 运行抽象',
        '单继承抽象 与 多实现抽象'
      ],
      answer: 0,
      explanation: '第 3 讲图 1 明确给出抽象的两大分类：过程抽象与数据抽象。'
    },
    {
      id: 'L03-03',
      chapter: 'L03',
      type: 'single',
      difficulty: 1,
      source: '第3讲 §2.4.2 & review-a §12',
      prompt: '在 `class Meter` 中，下列哪一个声明是【普通方法】而不是构造方法？',
      options: [
        'Meter() { }',
        'Meter(int start) { }',
        'public Meter(int start, String unit) { }',
        'void Meter() { }'
      ],
      answer: 3,
      explanation: '构造方法名必须与类名相同，且【不声明任何返回类型，也不能写 void】。写了 `void` 的 `void Meter()` 会被编译器视为普通方法。'
    },
    {
      id: 'L03-04',
      chapter: 'L03',
      type: 'judge',
      difficulty: 1,
      source: '第3讲 §2.4.2',
      prompt: '判断正误：在 `PhoneCard` 类中自定义了带 4 个参数的构造方法 `PhoneCard(long cn, int pw, double b, String s)` 之后，即使不手写无参构造方法，仍然可以使用 `new PhoneCard()` 创建对象。',
      options: ['正确', '错误'],
      answer: 1,
      explanation: '错误。只有当类中未定义任何构造方法时，系统才会自动生成默认的空无参构造方法；一旦自定义了任意构造方法，系统便不再自动生成无参构造方法。'
    },
    {
      id: 'L03-05',
      chapter: 'L03',
      type: 'single',
      difficulty: 2,
      source: 'review-a §12',
      prompt: '在 `class Meter` 中已经存在构造方法 `Meter(int start)`，下面哪一个声明可以与它构成合法的构造方法重载？',
      options: [
        'Meter(int initialValue) { }',
        'int Meter(int start) { return start; }',
        'Meter(int start, int step) { }',
        'private Meter(int s) { }'
      ],
      answer: 2,
      explanation: '构造方法重载要求参数列表不同（个数、类型或顺序不同）。仅修改形参名（A）或访问权限（D）会导致签名冲突编译失败；加返回类型（B）则变成了普通方法。'
    },
    {
      id: 'L03-06',
      chapter: 'L03',
      type: 'single',
      difficulty: 1,
      source: '第3讲 §2.4',
      prompt: '关于 Java 中构造方法的作用与调用方式，下列描述哪项正确？',
      options: [
        '构造方法主要用于对象销毁时的资源释放',
        '构造方法必须在对象创建完成后通过 `obj.ClassName()` 显式调用',
        '使用 `new` 创建对象时，系统会自动调用匹配的构造方法完成对象初始化',
        '每个类最多只能定义一个构造方法'
      ],
      answer: 2,
      explanation: '构造方法负责新对象的初始化，在 `new` 创建对象时由系统自动调用；一个类可以定义多个重载的构造方法。'
    },
    {
      id: 'L03-07',
      chapter: 'L03',
      type: 'single',
      difficulty: 2,
      source: '第2讲 §3.1.1',
      prompt: '已知 `String a = new String("123.45"); String b = a; String c = new String("123.45");`，下列说法正确的是？',
      options: [
        'b = a 为 b 开辟了新的对象内存空间并完整复制内容，因此 a 与 b 指向不同对象',
        'b = a 把 a 的对象引用赋给了 b，因此 a 与 b 指向同一个对象，而 c 指向新对象',
        'a、b、c 三个引用变量指向内存中的同一个对象',
        'String 不能使用 = 赋值，只能用 clone()'
      ],
      answer: 1,
      explanation: '当赋值号左侧是引用类型变量时，`b = a` 复制的是对象引用而非创建新对象；`new String(...)` 才会开辟新的对象空间。'
    },
    {
      id: 'L03-08',
      chapter: 'L03',
      type: 'design',
      difficulty: 2,
      source: 'review-a §15 & §36',
      prompt: '【封装设计实战】设计一个温控器类 `Thermostat`：\n1. 使用私有字段 `target` 保存目标温度（`int`），要求合法范围恒为 `[16, 30]`；\n2. 提供带参构造方法 `Thermostat(int initial)` 与受控修改方法 `setTarget(int value)` 以及读取方法 `getTarget()`；\n3. 无论在构造还是修改时，遇到小于 16 或大于 30 的非法值都必须先拦截并抛出 `IllegalArgumentException`，不破坏原合法状态。',
      starterCode: 'class Thermostat {\n    // 1. 声明私有字段\n\n    // 2. 构造方法（同样要检查合法性）\n\n    // 3. setTarget 与 getTarget\n}',
      checklist: [
        '字段 `target` 使用 `private int target;` 修饰，外部无法直接修改',
        '在 `setTarget(int value)` 中赋值前检查 `if (value < 16 || value > 30)`',
        '遇到非法值时抛出 `new IllegalArgumentException(...)`，不执行 `target = value;`',
        '构造方法 `Thermostat(int initial)` 同样调用 `setTarget(initial)` 或独立校验，建立合法初始状态',
        '提供 `getTarget()` 返回当前温度'
      ],
      referenceCode: 'class Thermostat {\n    private int target;\n\n    Thermostat(int initial) {\n        setTarget(initial);\n    }\n\n    public void setTarget(int value) {\n        if (value < 16 || value > 30) {\n            throw new IllegalArgumentException("温度必须在 16 到 30 之间: " + value);\n        }\n        this.target = value;\n    }\n\n    public int getTarget() {\n        return target;\n    }\n}',
      explanation: '按 `review-a §15` 原则：用 `private` 隐藏字段，把不变量检查放在构造入口与修改入口，且必须在赋值前拦截非法参数。让构造方法复用 `setTarget(initial)` 可避免校验逻辑重复。'
    },

    // ==================== L04 (10 题) ====================
    {
      id: 'L04-01',
      chapter: 'L04',
      type: 'single',
      difficulty: 1,
      source: '第4讲 §1.1',
      prompt: '已知 `abstract class PhoneCard { double balance; }`，在 `main` 中写 `PhoneCard card = new PhoneCard();` 会导致？',
      options: [
        '正常运行，balance 默认为 0.0',
        '编译报错：PhoneCard is abstract; cannot be instantiated',
        '编译通过，但运行时抛出 NullPointerException',
        '只有在抽象类包含抽象方法时才会报错，此处能正常编译'
      ],
      answer: 1,
      explanation: '只要类被 `abstract` 修饰，无论其中是否含抽象方法，都不能使用 `new PhoneCard()` 直接实例化。'
    },
    {
      id: 'L04-02',
      chapter: 'L04',
      type: 'single',
      difficulty: 1,
      source: '第4讲 §1.2, §2.4, §3.4 & review-a §11',
      prompt: '关于 `final` 修饰符的作用，下列哪项描述是【错误】的？',
      options: [
        'final 修饰的类不能再有子类（不能被 extends 继承）',
        'final 修饰的方法不能被子类覆盖（重写）',
        '已初始化的 final 局部变量不能被再次赋值',
        'final 修饰的引用变量所指向的对象，其内部非 final 字段也不能修改'
      ],
      answer: 3,
      explanation: '`final` 引用变量的含义是“引用本身不能重新指向别的对象”，但该对象内部的可变（非 `final`）字段仍可通过方法修改。'
    },
    {
      id: 'L04-03',
      chapter: 'L04',
      type: 'code_output',
      difficulty: 2,
      source: '第4讲 §2.3 & review-a §11',
      prompt: '写出下面这段结合 `static` 字段与静态初始化块代码的输出（用 `,` 分隔）：',
      code: 'class Badge {\n    static int issued;\n    static {\n        issued = 10;\n    }\n    private String title;\n    Badge(String title) {\n        this.title = title;\n        issued++;\n    }\n}\npublic class Main {\n    public static void main(String[] args) {\n        Badge a = new Badge("VIP");\n        Badge b = new Badge("Staff");\n        System.out.println(a.issued + "," + Badge.issued);\n    }\n}',
      expected: ['12,12', '12, 12'],
      displayAnswer: '12,12',
      placeholder: '请输入输出结果（多行可换行或用 / 分隔）',
      trace: [
        '首次加载 `Badge` 类时执行静态初始化块，`Badge.issued` 变为 10。',
        '`new Badge("VIP")` 执行构造，`issued` 自增为 11。',
        '`new Badge("Staff")` 执行构造，`issued` 自增为 12。',
        '`static` 字段为所有实例共享，故 `a.issued` 和 `Badge.issued` 都是 12。'
      ],
      explanation: '`static` 静态域属于整个类而非单个对象，所有实例共享同一份存储；`static {}` 静态初始化块在类加载时执行一次。'
    },
    {
      id: 'L04-04',
      chapter: 'L04',
      type: 'single',
      difficulty: 1,
      source: '第4讲 §4.3.13',
      prompt: '阅读下列代码，尝试编译时会发生什么？',
      code: 'public class Test {\n    String normalStr = "normal";\n    public static void main(String[] args) {\n        System.out.println(normalStr);\n    }\n}',
      options: [
        '编译运行正常，输出 normal',
        '编译运行正常，输出 null',
        '编译失败：non-static variable normalStr cannot be referenced from a static context',
        '运行时抛出 NullPointerException'
      ],
      answer: 2,
      explanation: '`main` 是 `static` 静态方法，不能直接访问非静态（实例）成员变量 `normalStr`；必须先创建对象 `new Test().normalStr` 或把字段改为 `static`。'
    },
    {
      id: 'L04-05',
      chapter: 'L04',
      type: 'single',
      difficulty: 2,
      source: '第4讲 §4.2 & §4.3.1',
      prompt: '在 `package perfect;` 中定义了一个 `public class Perfect`，其中包含 `static boolean isPerfect(int x)`（无访问修饰符）。另一个包 `package main;` 中的非子类 `Main` 能否调用 `Perfect.isPerfect(6)`？',
      options: [
        '可以，因为 Perfect 类是 public 的',
        '可以，因为 isPerfect 是 static 方法',
        '不可以，编译报错：isPerfect(int) 是包级默认访问权限，不能在包外访问',
        '可以，只要在 Main 中写了 import perfect.Perfect;'
      ],
      answer: 2,
      explanation: '无访问控制符的成员具有默认（包级）访问权限，仅允许同一包中的类访问；跨包访问需要成员本身也为 `public`（若是跨包子类还可用 `protected`）。'
    },
    {
      id: 'L04-06',
      chapter: 'L04',
      type: 'single',
      difficulty: 2,
      source: '第4讲 §4.2 & §4.3.3',
      prompt: '在 `package perfect;` 中定义了无修饰的默认类 `class Perfect`（非 `public`），但其内部有一个 `public static boolean isPerfect(int x)` 方法。在 `package main;` 中导入并调用它会出现什么结果？',
      options: [
        '正常编译运行，因为方法本身是 public',
        '编译失败：Perfect 类不是 public，无法从包外导入或访问',
        '仅当 Main 继承 Perfect 时才能在包外访问',
        '运行时抛出 SecurityException'
      ],
      answer: 1,
      explanation: '第 4 讲实验 4.3.3 明确验证：默认类（无 `public` 修饰的类）只对同包可见，其内部即使声明了 `public` 成员，包外依然完全无法访问。'
    },
    {
      id: 'L04-07',
      chapter: 'L04',
      type: 'single',
      difficulty: 1,
      source: '第4讲 §4.2',
      prompt: '在公共类（`public class`）中，使用 `protected` 修饰的类成员可以被哪些类访问？',
      options: [
        '仅本类内部',
        '仅同一包中的类',
        '同一包中的所有类，以及所有子类（含不同包中的子类）',
        '程序中的任何类'
      ],
      answer: 2,
      explanation: '访问权限由宽到严：`public`（所有类） > `protected`（同包类 + 所有子类） > 无修饰默认（同包类） > `private`（仅本类）。'
    },
    {
      id: 'L04-08',
      chapter: 'L04',
      type: 'single',
      difficulty: 2,
      source: '第4讲 §4.3.5–4.3.9',
      prompt: '下列哪一个方法声明的修饰符组合是【合法】的（可以通过编译）？',
      options: [
        'abstract private void test();',
        'abstract static void test();',
        'abstract final void test();',
        'abstract protected void test();'
      ],
      answer: 3,
      explanation: '抽象方法必须留给子类去重写，而 `private`、`static`、`final`（以及 `native`）均与“被子类重写”相矛盾，都是非法组合；`abstract protected` 或 `abstract public` 合法。'
    },
    {
      id: 'L04-09',
      chapter: 'L04',
      type: 'judge',
      difficulty: 1,
      source: '第4讲 §4.3.11',
      prompt: '判断正误：在一个未用 `abstract` 修饰的普通类中，可以声明一个 `abstract void test();` 方法，只要 `main` 方法里不去调用它就能编译通过。',
      options: ['正确', '错误'],
      answer: 1,
      explanation: '错误。只要类中包含 `abstract` 方法，该类本身就必须声明为 `abstract` 类，否则编译器直接报错 `is not abstract and does not override abstract method`。'
    },
    {
      id: 'L04-10',
      chapter: 'L04',
      type: 'single',
      difficulty: 2,
      source: '第4讲 §2.5 & §3.4',
      prompt: '关于修饰符 `volatile`、`native`、`synchronized`，下列对应关系完全正确的是？',
      options: [
        'volatile：可能被多线程同时修改的易失域；native：用其他语言实现且无方法体；synchronized：多线程同步协调',
        'volatile：只读常量；native：静态初始化块；synchronized：抽象类专用',
        'volatile：禁止继承；native：包内可见；synchronized：自动垃圾回收',
        '三者都是访问控制符，用于替代 public/private'
      ],
      answer: 0,
      explanation: '第 4 讲定义：`volatile` 修饰多线程共享的易失域；`native` 声明其他语言实现的本地方法（无方法体以分号结尾）；`synchronized` 用于多线程协调同步。'
    }
  ];

  window.JAVA_REVIEW_DATA.questions.push(...qs);
})();
