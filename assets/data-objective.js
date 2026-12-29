(function () {
  const DATA = window.JAVA_REVIEW_DATA;

  const extraObjectiveQs = [
    // ==================== L01 (+5: 3 single, 2 fill) ====================
    {
      id: 'OBJ-L01-01', chapter: 'L01', type: 'single', difficulty: 1,
      source: '第1讲 §3.1 & review-a §2 · 客观题抢分',
      prompt: '一个可独立运行的 Java Application 程序的入口 `main` 方法，其标准方法头应为？',
      options: [
        'public void main(String[] args)',
        'public static void main(String[] args)',
        'static int main(String args)',
        'private static void main(String[] args)'
      ],
      answer: 1,
      explanation: 'Java 程序入口 `main` 方法必须同时具备 `public`、`static`、`void` 和 `String[]`（或 `String args[]`）参数。'
    },
    {
      id: 'OBJ-L01-02', chapter: 'L01', type: 'single', difficulty: 1,
      source: '第1讲 §3.2 & review-a §2 · 客观题抢分',
      prompt: '使用 `javac Student.java` 编译成功后，同目录下默认生成的字节码文件名是？',
      options: ['Student.exe', 'Student.obj', 'Student.class', 'Student.jar'],
      answer: 2,
      explanation: '`javac` 将 `.java` 源文件编译为 `.class` 字节码文件，再由 `java Student` 启动 JVM 执行。'
    },
    {
      id: 'OBJ-L01-03', chapter: 'L01', type: 'single', difficulty: 1,
      source: '第1讲 §2.1 & review-a §2 · 客观题抢分',
      prompt: '下列工具中，专门负责将 Java 源代码编译为字节码并包含在 JDK 中的命令是？',
      options: ['java', 'javac', 'jvm', 'jre'],
      answer: 1,
      explanation: '`javac` 是编译器，属于 JDK 开发工具；`java` 是启动器，用于加载并执行已编译的 `.class`。'
    },
    {
      id: 'OBJ-L01-04', chapter: 'L01', type: 'fill', difficulty: 1,
      source: '第1讲 §2.1.2 & review-a §2 · 高频填空',
      prompt: '【客观填空】Java 程序编译后生成的字节码由 ______（填 3 个大写字母缩写）负责加载与执行，从而实现跨平台运行。',
      expected: ['JVM', 'jvm'],
      displayAnswer: 'JVM',
      placeholder: '填 3 个字母缩写',
      explanation: 'JVM（Java Virtual Machine，Java 虚拟机）负责执行 `.class` 字节码并屏蔽底层操作系统差异。'
    },
    {
      id: 'OBJ-L01-05', chapter: 'L01', type: 'fill', difficulty: 1,
      source: '第1讲 §3.2 & review-a §2 · 高频填空',
      prompt: '【客观填空】在命令行中把源文件 `Demo.java` 编译为字节码文件，应执行的命令是 `______ Demo.java`（只填命令名）。',
      expected: ['javac'],
      displayAnswer: 'javac',
      placeholder: '只填命令名',
      explanation: '`javac` 用于编译 `.java` 源文件；`java` 用于运行编译后的主类。'
    },

    // ==================== L02 (+16: 8 single, 6 fill, 2 judge) ====================
    {
      id: 'OBJ-L02-01', chapter: 'L02', type: 'single', difficulty: 1,
      source: '第2讲 §2.2 & review-a §3–4 · 客观题抢分',
      prompt: '下列选项中，哪一组【全部】都是合法的 Java 标识符？',
      options: [
        '_score、$price、item2',
        '2item、_score、userName',
        'class、total_1、$a',
        'first-name、age、count2'
      ],
      answer: 0,
      explanation: '标识符只能含字母、数字、`_`、`$` 且不能数字开头、不能是关键字、不能含 `-` 或空格。`2item` 数字开头、`class` 是关键字、`first-name` 含连字符均非法。'
    },
    {
      id: 'OBJ-L02-02', chapter: 'L02', type: 'single', difficulty: 1,
      source: '第2讲 §2.1 & review-a §6 · 客观题抢分',
      prompt: '下列关于 Java 基本数据类型字面量与变量声明的语句，哪一条能够正常通过编译？',
      options: [
        'boolean ok = 1;',
        'float f = 3.14;',
        'double d = 3.14;',
        'char c = "A";'
      ],
      answer: 2,
      explanation: '`boolean` 只能赋 `true/false`；小数默认 `double`，赋给 `float` 须加 `f/F`；`char` 须用单引号 `\'A\'` 而非双引号。'
    },
    {
      id: 'OBJ-L02-03', chapter: 'L02', type: 'single', difficulty: 1,
      source: '第2讲 §2.1 · 客观题抢分',
      prompt: '下列哪个类型【不属于】Java 的 8 种基本数据类型？',
      options: ['byte', 'short', 'char', 'String'],
      answer: 3,
      explanation: 'Java 8 种基本类型是 `byte/short/int/long/float/double/char/boolean`，`String` 是引用类型（类）。'
    },
    {
      id: 'OBJ-L02-04', chapter: 'L02', type: 'single', difficulty: 1,
      source: '第2讲 §3.3.1 & review-a §6 · 客观题抢分',
      prompt: '表达式 `17 / 5` 与 `17 % 5` 在 Java 中的计算结果分别是？',
      options: ['3.4 与 2', '3 与 2', '3 与 3', '4 与 2'],
      answer: 1,
      explanation: '两个 `int` 相除向零截断得 `3`，取余 `17 % 5` 得 `2`。'
    },
    {
      id: 'OBJ-L02-05', chapter: 'L02', type: 'single', difficulty: 2,
      source: '第2讲 §3.3.2 & review-a §7, §30 · 客观题抢分',
      prompt: '执行 `int a = 5; int b = a++;` 后，`a` 和 `b` 的值分别是？',
      options: ['a = 6, b = 6', 'a = 5, b = 6', 'a = 6, b = 5', 'a = 5, b = 5'],
      answer: 2,
      explanation: '后置自增 `a++` 先把旧值 `5` 赋给 `b`，再将 `a` 自增为 `6`。'
    },
    {
      id: 'OBJ-L02-06', chapter: 'L02', type: 'single', difficulty: 2,
      source: '第2讲 §4.2 · 客观题抢分',
      prompt: '在 `switch (k)` 语句中，若匹配的 `case` 分支末尾没有写 `break;`，程序会怎样执行？',
      options: [
        '编译报错，缺少 break 无法通过编译',
        '执行完该分支后自动跳出 switch 语句',
        '继续向下顺序执行后续 case/default 分支中的语句（贯穿），直到遇到 break 或 switch 结束',
        '运行时抛出 RuntimeException'
      ],
      answer: 2,
      explanation: '`switch` 具有 case 贯穿特性，省略 `break` 会继续执行下面的分支体，直到遇到 `break`、`return` 或右大括号。'
    },
    {
      id: 'OBJ-L02-07', chapter: 'L02', type: 'single', difficulty: 1,
      source: '第2讲 §4.3 & review-a §8 · 客观题抢分',
      prompt: '三种循环语句 `for`、`while`、`do-while` 中，无论循环条件初始是否为真，循环体【至少执行一次】的是？',
      options: ['for', 'while', 'do-while', '三者都至少执行一次'],
      answer: 2,
      explanation: '`do-while` 先执行循环体再判断条件，因此必定至少执行 1 次；`for` 和 `while` 先判断条件，条件初值为假时执行 0 次。'
    },
    {
      id: 'OBJ-L02-08', chapter: 'L02', type: 'single', difficulty: 1,
      source: '第2讲 §5 & review-a §9 · 客观题抢分',
      prompt: '声明并创建 `int[] arr = new int[5];` 后，该数组最后一个有效元素的下标以及它的默认值分别是？',
      options: ['下标 5，默认值 0', '下标 4，默认值 0', '下标 4，默认值 null', '下标 5，默认值 1'],
      answer: 1,
      explanation: '长度为 `n` 的数组有效下标是 `0` 到 `n - 1`（此处 `0..4`），`new int[5]` 所有元素自动初始化为 `0`。'
    },
    {
      id: 'OBJ-L02-09', chapter: 'L02', type: 'judge', difficulty: 1,
      source: '第2讲 §2.2 & review-a §3 · 客观判断',
      prompt: '判断正误：Java 语言严格区分大小写，因此变量名 `count` 与 `Count` 代表两个不同的标识符。',
      options: ['正确', '错误'],
      answer: 0,
      explanation: '正确。Java 对大小写敏感，`count` 和 `Count`、`student` 和 `Student` 都是完全不同的标识符。'
    },
    {
      id: 'OBJ-L02-10', chapter: 'L02', type: 'judge', difficulty: 1,
      source: '第2讲 §2.1 & review-a §6 · 客观判断',
      prompt: '判断正误：在 Java 中可以像 C 语言一样写 `if (1) { ... }`，把非零整数直接当作真条件使用。',
      options: ['正确', '错误'],
      answer: 1,
      explanation: '错误。Java 的条件表达式必须是 `boolean` 类型（`true`/`false`），不能把整数直接当作布尔条件。'
    },
    {
      id: 'OBJ-L02-11', chapter: 'L02', type: 'fill', difficulty: 1,
      source: '第2讲 §3.5 · 高频填空',
      prompt: '【客观填空】Java 中的“简洁或”（短路逻辑或）运算符是 ______。',
      expected: ['||'],
      displayAnswer: '||',
      placeholder: '输入运算符',
      explanation: '简洁（短路）逻辑与是 `&&`，简洁（短路）逻辑或是 `||`。'
    },
    {
      id: 'OBJ-L02-12', chapter: 'L02', type: 'fill', difficulty: 1,
      source: '第2讲 §2.1 & review-a §6 · 高频填空',
      prompt: '【客观填空】Java 中，双精度浮点型（常用小数的默认类型）的关键字是 ______。',
      expected: ['double'],
      displayAnswer: 'double',
      placeholder: '输入数据类型关键字',
      explanation: '单精度浮点型是 `float`，双精度浮点型是 `double`（64 位，也是小数字面量的默认类型）。'
    },
    {
      id: 'OBJ-L02-13', chapter: 'L02', type: 'fill', difficulty: 1,
      source: '第2讲 §3.3.1 & review-a §6 · 高频填空',
      prompt: '【客观填空】已知 `int m = 19;`，表达式 `m % 5` 的值是 ______。',
      expected: ['4'],
      displayAnswer: '4',
      placeholder: '输入整数结果',
      explanation: '`19 = 3 * 5 + 4`，取余运算 `19 % 5` 结果为 `4`。'
    },
    {
      id: 'OBJ-L02-14', chapter: 'L02', type: 'fill', difficulty: 1,
      source: '第2讲 §4.4 & review-a §8 · 高频填空',
      prompt: '【客观填空】在循环体中，用于立即结束【整个当前循环】的跳转关键字是 ______；用于只跳过本轮剩余语句进入下一轮的关键字是 `continue`。',
      expected: ['break'],
      displayAnswer: 'break',
      placeholder: '输入跳转关键字',
      explanation: '`break` 直接退出当前循环；`continue` 跳到本轮末尾继续下一轮。'
    },
    {
      id: 'OBJ-L02-15', chapter: 'L02', type: 'fill', difficulty: 1,
      source: '第2讲 §5 & review-a §9 · 高频填空',
      prompt: '【客观填空】已知二维数组 `int[][] a = new int[4][3];`，表达式 `a.length` 的值是 ______。',
      expected: ['4'],
      displayAnswer: '4',
      placeholder: '输入整数',
      explanation: '二维数组 `a.length` 表示行数（4），`a[i].length` 表示第 `i` 行的列数（3）。'
    },
    {
      id: 'OBJ-L02-16', chapter: 'L02', type: 'fill', difficulty: 1,
      source: '第2讲 §3.3.2 & review-a §30 · 高频填空',
      prompt: '【客观填空】已知 `int n = 10;`，执行语句 `n = n++;` 后，变量 `n` 的值是 ______。',
      expected: ['10'],
      displayAnswer: '10',
      placeholder: '输入整数',
      explanation: '高频陷阱：`n++` 先交出旧值 `10`，随后 `n` 自增为 `11`，但最后的赋值 `n = 10` 又把旧值写回，最终仍为 `10`。'
    },

    // ==================== L03 (+6: 4 single, 2 fill) ====================
    {
      id: 'OBJ-L03-01', chapter: 'L03', type: 'single', difficulty: 1,
      source: '第3讲 §2.4.2 & review-a §12 · 客观题抢分',
      prompt: '关于 Java 构造方法的语法特点，下列说法【正确】的是？',
      options: [
        '构造方法必须声明返回类型为 void',
        '构造方法名必须与类名完全相同，且不写任何返回类型（包括 void）',
        '构造方法只能有一个，不能重载',
        '构造方法必须用 static 修饰'
      ],
      answer: 1,
      explanation: '构造方法与类同名、无返回类型（连 `void` 也不写）、可以重载、不能是 `static`。'
    },
    {
      id: 'OBJ-L03-02', chapter: 'L03', type: 'single', difficulty: 1,
      source: '第3讲 §2.4.1 & 往年真题 选19 · 客观题抢分',
      prompt: '已知类 `Book` 只有一个带参构造方法 `Book(String title)`，下列哪条语句可以合法创建 `Book` 对象？',
      options: [
        'Book b = new Book();',
        'Book b = new Book("Java");',
        'Book b = Book("Java");',
        'Book b;'
      ],
      answer: 1,
      explanation: '自定义带参构造后系统不再提供默认无参构造（A 错）；创建对象必须用 `new`（C 错）；`Book b;` 仅声明引用未建对象（D 错）。'
    },
    {
      id: 'OBJ-L03-03', chapter: 'L03', type: 'single', difficulty: 1,
      source: 'review-a §15 & §36 · 客观题抢分',
      prompt: '某类要求字段 `age` 始终非负。在 `setAge(int value)` 中发现 `value < 0` 时，最符合封装不变量原则的做法是？',
      options: [
        '直接执行 age = value; 然后打印一行提示',
        '在赋值前拦截并抛出 IllegalArgumentException，保持原 age 不变',
        '把 age 改成 public 让调用方自己负责判断',
        '忽略 if 检查，等读取时再取绝对值'
      ],
      answer: 1,
      explanation: '封装要求在赋值前拦截非法参数并拒绝修改，保证对象状态始终合法。'
    },
    {
      id: 'OBJ-L03-04', chapter: 'L03', type: 'single', difficulty: 2,
      source: '第3讲 §2.4.2 · 客观题抢分',
      prompt: '在类 `Student` 中定义 `public void Student() { ... }`，编译器会如何看待它？',
      options: [
        '它是一个合法的无参构造方法',
        '它是一个碰巧与类同名的普通实例方法，而不是构造方法',
        '直接编译报错，方法名不允许与类名相同',
        '它会自动在 new Student() 时执行'
      ],
      answer: 1,
      explanation: '只要写了返回类型（包括 `void`），就属于普通方法而非构造方法，不会被 `new` 自动调用。'
    },
    {
      id: 'OBJ-L03-05', chapter: 'L03', type: 'fill', difficulty: 1,
      source: '第3讲 §2.4.1 & 往年真题 选19 · 高频填空',
      prompt: '【客观填空】在 Java 中，使用关键字 ______ 配合构造方法可以在堆内存中创建一个类的新对象实例。',
      expected: ['new'],
      displayAnswer: 'new',
      placeholder: '输入 Java 关键字',
      explanation: '语法为 `类名 对象名 = new 构造方法(实参);`。'
    },
    {
      id: 'OBJ-L03-06', chapter: 'L03', type: 'fill', difficulty: 1,
      source: 'review-a §15 & 往年真题 选20 · 高频填空',
      prompt: '【客观填空】为了实现封装、阻止外部类直接读写某个字段，通常应使用访问控制修饰符 ______ 修饰该字段。',
      expected: ['private'],
      displayAnswer: 'private',
      placeholder: '输入访问控制符',
      explanation: '`private` 仅允许在本类内部访问，外部必须通过受控的 getter/setter 交互。'
    },

    // ==================== L04 (+7: 4 single, 2 fill, 1 judge) ====================
    {
      id: 'OBJ-L04-01', chapter: 'L04', type: 'single', difficulty: 1,
      source: '第4讲 §2.2 & review-a §11 · 客观题抢分',
      prompt: '类 `Counter` 中定义了 `static int total = 0;`，下列说法【正确】的是？',
      options: [
        '必须先 new Counter() 之后才能访问 total',
        '可以通过类名 Counter.total 直接访问，且所有 Counter 对象共享这一份数据',
        '每个 Counter 实例各自独立保存一份 total',
        'static 字段的值在程序运行期间不能被修改'
      ],
      answer: 1,
      explanation: '`static` 成员属于类，不依赖实例即可通过 `类名.成员` 访问，且为所有实例共享；只有 `final` 才限制不可修改。'
    },
    {
      id: 'OBJ-L04-02', chapter: 'L04', type: 'single', difficulty: 1,
      source: '第4讲 §1.2 & review-a §11 · 客观题抢分',
      prompt: '使用 `final` 修饰一个类（如 `final class Tool {}`）的直接效果是？',
      options: [
        '该类不能创建对象实例',
        '该类不能被其他类 extends 继承',
        '该类的所有字段自动变成 static',
        '该类只能包含抽象方法'
      ],
      answer: 1,
      explanation: '`final` 修饰类表示“最终类”，禁止被继承；不能实例化的是 `abstract` 类。'
    },
    {
      id: 'OBJ-L04-03', chapter: 'L04', type: 'single', difficulty: 2,
      source: '第4讲 §4.3.5–4.3.9 · 客观题抢分',
      prompt: '下列哪组类/方法修饰符搭配在一起会【导致编译错误】？',
      options: [
        'public static final int MAX = 100;',
        'public abstract void draw();',
        'abstract final class Shape {}',
        'protected void reset() {}'
      ],
      answer: 2,
      explanation: '`abstract` 要求被子类继承实现，而 `final` 禁止被继承，两者逻辑冲突，编译器报 `illegal combination of modifiers`。'
    },
    {
      id: 'OBJ-L04-04', chapter: 'L04', type: 'single', difficulty: 1,
      source: '第4讲 §4.2 · 客观题抢分',
      prompt: '四种访问权限按可见范围【从大到小】排序，正确的是？',
      options: [
        'public > protected > 默认（包级） > private',
        'public > 默认（包级） > protected > private',
        'protected > public > 默认（包级） > private',
        'public > private > protected > 默认（包级）'
      ],
      answer: 0,
      explanation: '`public`（所有类）> `protected`（同包 + 所有子类）> 默认无修饰（仅同包）> `private`（仅本类）。'
    },
    {
      id: 'OBJ-L04-05', chapter: 'L04', type: 'judge', difficulty: 1,
      source: '第4讲 §4.3.13 · 客观判断',
      prompt: '判断正误：在 `public static void main(String[] args)` 静态方法中，可以直接通过变量名读写本类的非 `static` 实例成员变量，无需先创建对象。',
      options: ['正确', '错误'],
      answer: 1,
      explanation: '错误。静态方法不绑定具体对象，不能直接访问非静态成员变量或非静态方法，必须先创建对象实例。'
    },
    {
      id: 'OBJ-L04-06', chapter: 'L04', type: 'fill', difficulty: 1,
      source: '第4讲 §2.4 & review-a §11 · 高频填空',
      prompt: '【客观填空】在 Java 中，用来声明不可再次赋值的常量（或不可被继承的类、不可被重写的方法）的关键字是 ______。',
      expected: ['final'],
      displayAnswer: 'final',
      placeholder: '输入 Java 关键字',
      explanation: '`final` 修饰变量为常量不可二次赋值，修饰方法不可重写，修饰类不可继承。'
    },
    {
      id: 'OBJ-L04-07', chapter: 'L04', type: 'fill', difficulty: 1,
      source: '第4讲 §2.2 & review-a §11 · 高频填空',
      prompt: '【客观填空】用于声明属于整个类、由该类所有实例共同共享的成员（字段或方法）的关键字是 ______。',
      expected: ['static'],
      displayAnswer: 'static',
      placeholder: '输入 Java 关键字',
      explanation: '`static` 修饰静态域和静态方法，归类所有而非单个对象。'
    },

    // ==================== L05 (+4: 2 single, 1 fill, 1 judge) ====================
    {
      id: 'OBJ-L05-01', chapter: 'L05', type: 'single', difficulty: 1,
      source: '第5讲 §2 & §3.2 · 客观题抢分',
      prompt: '子类 `Dog` 重写了父类 `Animal` 的 `show()` 方法。若想在 `Dog.show()` 内部复用父类原有的 `show()` 逻辑，应如何调用？',
      options: ['this.show();', 'super.show();', 'Animal.show();', 'parent.show();'],
      answer: 1,
      explanation: '`super.show()` 调用父类被覆盖的实例方法；写 `this.show()` 会引发无限递归导致栈溢出。'
    },
    {
      id: 'OBJ-L05-02', chapter: 'L05', type: 'single', difficulty: 1,
      source: '第5讲 §1 & 第6讲 §2.2 · 客观题抢分',
      prompt: '在 Java 类声明中，用于表示一个类继承另一个父类的关键字是？',
      options: ['implements', 'extends', 'import', 'super'],
      answer: 1,
      explanation: '类继承父类用 `extends`，类实现接口用 `implements`。'
    },
    {
      id: 'OBJ-L05-03', chapter: 'L05', type: 'judge', difficulty: 1,
      source: '第5讲 §1 & 第4讲 §4.3.10 · 客观判断',
      prompt: '判断正误：子类继承父类后，可以直接在子类方法体中通过字段名修改父类声明为 `private` 的成员变量。',
      options: ['正确', '错误'],
      answer: 1,
      explanation: '错误。`private` 成员仅在本类内部可见，子类不能直接访问，只能通过父类提供的非私有（如 `public`/`protected`）方法间接操作。'
    },
    {
      id: 'OBJ-L05-04', chapter: 'L05', type: 'fill', difficulty: 1,
      source: '第5讲 §1 & review-a §16 · 高频填空',
      prompt: '【客观填空】声明子类 `Dog` 继承父类 `Animal` 时，类头应写作 `class Dog ______ Animal`。',
      expected: ['extends'],
      displayAnswer: 'extends',
      placeholder: '输入 Java 关键字',
      explanation: 'Java 中类继承使用 `extends` 关键字，且只支持单继承。'
    },

    // ==================== L06 (+12: 6 single, 4 fill, 2 judge) ====================
    {
      id: 'OBJ-L06-01', chapter: 'L06', type: 'single', difficulty: 1,
      source: '第6讲 §4.1 & review-a §13 · 客观题抢分',
      prompt: '在同一个类中已有方法 `int add(int a, int b)`，下列哪个声明可以与它构成合法的方法【重载（Overload）】？',
      options: [
        'double add(int a, int b)',
        'int add(int x, int y)',
        'int add(int a, int b, int c)',
        'private int add(int a, int b)'
      ],
      answer: 2,
      explanation: '重载必须改变参数列表（个数、类型或顺序）。仅改返回类型（A）、形参名（B）或访问权限（D）都不能构成重载。'
    },
    {
      id: 'OBJ-L06-02', chapter: 'L06', type: 'single', difficulty: 2,
      source: '第6讲 §5.2 & review-a §14 · 客观题抢分',
      prompt: '已知 `TouchScreen extends Screen`，`Screen` 只有无参 `mode()`，`TouchScreen` 重写了 `mode()` 并新增了 `mode(int level)`。声明 `Screen s = new TouchScreen();` 后，下列哪项说法正确？',
      options: [
        's.mode() 和 s.mode(2) 都能通过编译',
        's.mode() 能通过编译并执行 TouchScreen 的重写版本；s.mode(2) 编译失败',
        's.mode() 执行 Screen 的版本；s.mode(2) 编译通过',
        '两行都无法通过编译'
      ],
      answer: 1,
      explanation: '编译看声明类型 `Screen`（有 `mode()` 无 `mode(int)`），运行看实际类型 `TouchScreen`（执行重写后的 `mode()`）。'
    },
    {
      id: 'OBJ-L06-03', chapter: 'L06', type: 'single', difficulty: 1,
      source: '第6讲 §5.1 & §5.3 · 客观题抢分',
      prompt: '在将父类引用 `Person p` 向下强制转型为 `(Chinese) p` 之前，通常应使用哪个运算符检查对象实际类型以避免 `ClassCastException`？',
      options: ['typeof', 'instanceof', 'extends', 'equals'],
      answer: 1,
      explanation: '先写 `if (p instanceof Chinese)` 判断对象实际类型兼容后再强转，可彻底避免运行期 `ClassCastException`。'
    },
    {
      id: 'OBJ-L06-04', chapter: 'L06', type: 'single', difficulty: 1,
      source: '第6讲 §9.1 · 客观题抢分',
      prompt: '在某个类的成员变量区声明 `int count; boolean ready; String name;` 且未写初值，创建对象后它们的默认值依次是？',
      options: [
        '0、false、""',
        '0、false、null',
        '1、true、null',
        '编译报错，成员变量必须显式赋初值'
      ],
      answer: 1,
      explanation: '对象创建时成员变量自动获得默认值：整型 `0`、布尔 `false`、引用类型（如 `String`）为 `null`（注意不是空串 `""`）。'
    },
    {
      id: 'OBJ-L06-05', chapter: 'L06', type: 'single', difficulty: 2,
      source: '第6讲 §11.3 & review-a §16 · 客观题抢分',
      prompt: '某非抽象类 `Light` 实现了接口 `Measured`（含 `int usage();`），在 `Light` 中实现 `usage()` 时，访问修饰符【必须】写成？',
      options: ['private', 'protected', '默认不写', 'public'],
      answer: 3,
      explanation: '接口中的抽象方法默认隐式为 `public abstract`，实现类重写时不能缩小访问权限，因此必须显式写 `public`。'
    },
    {
      id: 'OBJ-L06-06', chapter: 'L06', type: 'single', difficulty: 1,
      source: '第6讲 §11 & review-a §16 · 客观题抢分',
      prompt: '关于抽象类与接口的相同点和不同点，下列描述【正确】的是？',
      options: [
        '抽象类和接口都不能直接使用 new 类型名() 实例化',
        '一个类可以继承多个抽象类，但只能实现一个接口',
        '抽象类中绝对不能定义普通方法和构造方法',
        '接口中可以定义构造方法用于初始化字段'
      ],
      answer: 0,
      explanation: '抽象类与接口均不可直接实例化；类单继承多实现；抽象类可有构造与普通方法；接口没有构造方法。'
    },
    {
      id: 'OBJ-L06-07', chapter: 'L06', type: 'judge', difficulty: 1,
      source: '第6讲 §11.1 & review-a §16 · 客观判断',
      prompt: '判断正误：在 Java 中，一个类可以同时实现多个接口，接口名之间用逗号分隔（如 `class A implements I1, I2`）。',
      options: ['正确', '错误'],
      answer: 0,
      explanation: '正确。类虽然只能单继承一个父类，但可以通过 `implements` 同时实现多个接口。'
    },
    {
      id: 'OBJ-L06-08', chapter: 'L06', type: 'judge', difficulty: 1,
      source: '第6讲 §9.1 · 客观判断',
      prompt: '判断正误：方法内部声明的局部变量 `int x;` 如果没有赋值，系统会自动给它赋默认值 `0`，可以直接 `System.out.println(x);`。',
      options: ['正确', '错误'],
      answer: 1,
      explanation: '错误。只有类的成员变量会自动赋默认值；方法内的局部变量使用前必须显式初始化，否则直接编译报错。'
    },
    {
      id: 'OBJ-L06-09', chapter: 'L06', type: 'fill', difficulty: 1,
      source: '第6讲 §11.2 · 高频填空',
      prompt: '【客观填空】在 Java 中，用来定义一个接口的关键字是 ______。',
      expected: ['interface'],
      displayAnswer: 'interface',
      placeholder: '输入 Java 关键字',
      explanation: '声明接口用 `interface 接口名 { ... }`，实现接口用 `implements`。'
    },
    {
      id: 'OBJ-L06-10', chapter: 'L06', type: 'fill', difficulty: 1,
      source: '第6讲 §5.3 · 高频填空',
      prompt: '【客观填空】在向下类型转换前，用于判断对象是否属于指定类型或其子类实例的运算符是 ______。',
      expected: ['instanceof'],
      displayAnswer: 'instanceof',
      placeholder: '输入运算符（全小写）',
      explanation: '`obj instanceof Type` 返回 `boolean`，可避免不安全强转抛出 `ClassCastException`。'
    },
    {
      id: 'OBJ-L06-11', chapter: 'L06', type: 'fill', difficulty: 1,
      source: '第6讲 §12 · 高频填空',
      prompt: '【客观填空】在 Java 源文件中，用于引入其他包中的类（如 `java.util.Vector`）的关键字是 ______。',
      expected: ['import'],
      displayAnswer: 'import',
      placeholder: '输入 Java 关键字',
      explanation: '`package` 声明本文件所属包（首条语句），`import` 导入外部包中的类（位于所有类定义之前）。'
    },
    {
      id: 'OBJ-L06-12', chapter: 'L06', type: 'fill', difficulty: 1,
      source: '第6讲 §5.1 · 高频填空',
      prompt: '【客观填空】如果将实际类型为 `Person` 的对象强制转换为子类 `Chinese`，程序在运行时会抛出异常 ______（填异常类名）。',
      expected: ['ClassCastException', 'java.lang.ClassCastException'],
      displayAnswer: 'ClassCastException',
      placeholder: '输入异常类名',
      explanation: '向下转型目标类型与对象实际类型不兼容时，运行时抛出 `ClassCastException`。'
    },

    // ==================== L07 (+10: 5 single, 4 fill, 1 judge) ====================
    {
      id: 'OBJ-L07-01', chapter: 'L07', type: 'single', difficulty: 1,
      source: '第7讲 §1.1 · 客观题抢分',
      prompt: 'Java 中所有类（包括系统类和用户自定义类）的直接或间接根父类是？',
      options: ['System', 'Class', 'Object', 'String'],
      answer: 2,
      explanation: '`java.lang.Object` 是 Java 类层次结构的唯一根类，未显式写 `extends` 的类默认直接继承 `Object`。'
    },
    {
      id: 'OBJ-L07-02', chapter: 'L07', type: 'single', difficulty: 1,
      source: '第7讲 §1.2 · 客观题抢分',
      prompt: '要把数字字符串 `"42"` 转换为基本整型 `int`，应调用下列哪个静态方法？',
      options: [
        'Integer.parseInt("42")',
        'String.toInt("42")',
        'int.valueOf("42")',
        'Math.parseInt("42")'
      ],
      answer: 0,
      explanation: '`Integer.parseInt(String s)` 将十进制数字字符串解析为基本类型 `int`；若格式非法抛出 `NumberFormatException`。'
    },
    {
      id: 'OBJ-L07-03', chapter: 'L07', type: 'single', difficulty: 1,
      source: '第7讲 §3.2 & review-a §10 · 客观题抢分',
      prompt: '下列四个表达式中，计算结果为 `true` 的是？',
      options: [
        '" ".isEmpty()',
        '"".isEmpty()',
        '"0".isEmpty()',
        '"null".isEmpty()'
      ],
      answer: 1,
      explanation: '`isEmpty()` 仅在字符串长度为 0 时返回 `true`。仅含空格的 `" "` 长度为 1，返回 `false`。'
    },
    {
      id: 'OBJ-L07-04', chapter: 'L07', type: 'single', difficulty: 1,
      source: '第7讲 §2 & review-a §17 · 客观题抢分',
      prompt: '一个 `Vector<String> v` 依次添加了 `"east"`、`"west"`、`"north"`。执行 `v.remove(0);` 后，再调用 `v.get(0)` 返回？',
      options: ['"east"', '"west"', '"north"', 'null'],
      answer: 1,
      explanation: '`remove(0)` 按下标删掉 `"east"` 后，后面的 `"west"`、`"north"` 依次前移，新下标 0 变为 `"west"`。'
    },
    {
      id: 'OBJ-L07-05', chapter: 'L07', type: 'single', difficulty: 1,
      source: '第7讲 §2.5 · 客观题抢分',
      prompt: '已知 `int[] arr` 是数组，`Vector<Integer> vec` 是向量，获取它们当前元素个数的正确写法分别是？',
      options: [
        'arr.length() 与 vec.size',
        'arr.length 与 vec.size()',
        'arr.size() 与 vec.length',
        'arr.count 与 vec.length()'
      ],
      answer: 1,
      explanation: '高频易混点：数组用属性 `arr.length`（无括号），字符串用方法 `s.length()`，向量用方法 `vec.size()`！'
    },
    {
      id: 'OBJ-L07-06', chapter: 'L07', type: 'judge', difficulty: 1,
      source: 'review-a §10 · 客观判断',
      prompt: '判断正误：字符串 `"   "`（包含 3 个空格）调用 `isEmpty()` 的返回值是 `true`。',
      options: ['正确', '错误'],
      answer: 1,
      explanation: '错误。空格也是字符，`"   ".length()` 为 3，因此 `isEmpty()` 返回 `false`。'
    },
    {
      id: 'OBJ-L07-07', chapter: 'L07', type: 'fill', difficulty: 1,
      source: '第7讲 §3.3 & 往年真题 填7 · 高频填空',
      prompt: '【客观填空】已知 `String s = "Hello";`，表达式 `s.substring(1, 4)` 返回的字符串是 ______。',
      expected: ['"ell"', 'ell'],
      displayAnswer: '"ell"',
      placeholder: '例如："ell"',
      explanation: '左闭右开 `[1, 4)`，取下标 1(`e`)、2(`l`)、3(`l`)，返回 `"ell"`。'
    },
    {
      id: 'OBJ-L07-08', chapter: 'L07', type: 'fill', difficulty: 1,
      source: '第7讲 §2 & review-a §17 · 高频填空',
      prompt: '【客观填空】获取 `Vector` 对象 `list` 中当前元素个数，应调用的方法是 `list.`______（填方法名）。',
      expected: ['size', 'size()'],
      displayAnswer: 'size()',
      placeholder: '例如：size()',
      explanation: '`Vector` 用 `size()` 获取元素个数，`get(i)` 获取第 `i` 个元素，`add(e)` 追加元素。'
    },
    {
      id: 'OBJ-L07-09', chapter: 'L07', type: 'fill', difficulty: 1,
      source: '第7讲 §1.2 · 高频填空',
      prompt: '【客观填空】Java 基本数据类型 `int` 对应的包装类类名是 ______（注意首字母大写）。',
      expected: ['Integer'],
      displayAnswer: 'Integer',
      placeholder: '输入包装类名',
      explanation: '`int → Integer`，`char → Character`，其余 6 种基本类型包装类均为首字母大写（`Boolean`/`Double` 等）。'
    },
    {
      id: 'OBJ-L07-10', chapter: 'L07', type: 'fill', difficulty: 1,
      source: 'review-a §10 · 高频填空',
      prompt: '【客观填空】当引用变量 `String s = null;` 时直接调用 `s.length()`，程序会在运行时抛出异常 ______（填异常类名）。',
      expected: ['NullPointerException', 'java.lang.NullPointerException'],
      displayAnswer: 'NullPointerException',
      placeholder: '输入异常类名',
      explanation: '对 `null` 空引用调用任何实例方法或访问实例字段，都会立即抛出 `NullPointerException`。'
    },

    // ==================== L08 (+4: 3 single, 1 fill) ====================
    {
      id: 'OBJ-L08-01', chapter: 'L08', type: 'single', difficulty: 1,
      source: '第8讲 §3.2 · 客观题抢分',
      prompt: '下列哪种数据结构或前提条件是使用【对分查找（二分查找）】所必需的？',
      options: [
        '数组元素必须按升序或降序排列（有序）',
        '数组元素必须全为正整数',
        '数组长度必须是 2 的整数次幂',
        '数组不能包含奇数'
      ],
      answer: 0,
      explanation: '二分查找通过比较中间值每次排除一半区间，前提条件是查找序列必须有序。'
    },
    {
      id: 'OBJ-L08-02', chapter: 'L08', type: 'single', difficulty: 1,
      source: '第8讲 §5 & §6 · 客观题抢分',
      prompt: '在基础数据结构中，遵循“先进先出（FIFO）”与“后进先出（LIFO）”原则的分别是？',
      options: [
        '堆栈、队列',
        '队列、堆栈',
        '二叉树、链表',
        '链表、数组'
      ],
      answer: 1,
      explanation: '队列（Queue）队尾进队头出，先进先出 FIFO；堆栈（Stack）栈顶进出，后进先出 LIFO。'
    },
    {
      id: 'OBJ-L08-03', chapter: 'L08', type: 'single', difficulty: 2,
      source: '第8讲 §2.1–2.3 · 客观题抢分',
      prompt: '对升序排序而言，如果在【第 1 趟】结束后，保证整个数组的最大值已经被移到数组最末尾位置，且比较方式是相邻元素两两交换，这属于哪种排序？',
      options: ['冒泡排序', '选择排序', '插入排序', '二分查找'],
      answer: 0,
      explanation: '冒泡排序通过相邻两两比较交换，每趟将未排区间的最大值“冒泡/沉底”至区间末端。'
    },
    {
      id: 'OBJ-L08-04', chapter: 'L08', type: 'fill', difficulty: 1,
      source: '第8讲 §3.2 · 高频填空',
      prompt: '【客观填空】在标准二分查找代码中，当目标元素 `key` 不存在于数组中时，方法通常约定返回整数 ______ 表示未找到。',
      expected: ['-1'],
      displayAnswer: '-1',
      placeholder: '输入整数',
      explanation: '合法数组下标从 `0` 开始，因此查找失败通常返回 `-1`。'
    },

    // ==================== L09 (+6: 3 single, 2 fill, 1 judge) ====================
    {
      id: 'OBJ-L09-01', chapter: 'L09', type: 'single', difficulty: 1,
      source: '第9讲 §1.2.1 · 客观题抢分',
      prompt: '访问长度为 3 的数组 `a` 的 `a[3]` 元素时，JVM 运行时会抛出哪种异常？',
      options: [
        'NullPointerException',
        'ArithmeticException',
        'ArrayIndexOutOfBoundsException',
        'NumberFormatException'
      ],
      answer: 2,
      explanation: '长度为 3 的数组合法下标为 `0, 1, 2`，访问 `a[3]` 越界抛出 `ArrayIndexOutOfBoundsException`。'
    },
    {
      id: 'OBJ-L09-02', chapter: 'L09', type: 'single', difficulty: 1,
      source: '第9讲 §2.1 & review-a §22 · 客观题抢分',
      prompt: '已知 `Thread t = new MyThread();`，直接调用 `t.run()` 与调用 `t.start()` 的区别是？',
      options: [
        '两者都会启动一个全新的并发线程',
        't.start() 启动新线程并由系统调度执行 run()；直接调 t.run() 只是在当前线程进行普通方法调用',
        't.run() 启动新线程，t.start() 只是初始化线程名',
        '调用 t.start() 会导致编译错误'
      ],
      answer: 1,
      explanation: '`review-a §22` 必考原句：启动新线程用 `Thread.start()`，直接调用 `run()` 只是普通方法调用。'
    },
    {
      id: 'OBJ-L09-03', chapter: 'L09', type: 'single', difficulty: 1,
      source: '第9讲 §1.3 & review-a §18 · 客观题抢分',
      prompt: '在一个 `try-catch-finally` 结构中，如果 `try` 内所有语句都正常执行没有抛出任何异常，接下来的执行顺序是？',
      options: [
        '跳过 catch，也跳过 finally',
        '执行第一个 catch，再执行 finally',
        '跳过所有 catch，但仍执行 finally，再继续后续语句',
        '程序直接退出'
      ],
      answer: 2,
      explanation: '无异常时忽略所有 `catch` 块，但 `finally` 块在退出结构前必然执行。'
    },
    {
      id: 'OBJ-L09-04', chapter: 'L09', type: 'judge', difficulty: 1,
      source: '第9讲 §1.2 & review-a §18 · 客观判断',
      prompt: '判断正误：在一个 `for` 循环体内如果使用 `try-catch` 捕获并处理了异常（且没有 `break`/`return`），该 `for` 循环可以继续执行下一轮迭代。',
      options: ['正确', '错误'],
      answer: 0,
      explanation: '正确。异常在循环体内部被捕获处理后，当前轮结束，循环会继续执行后续迭代（对应 `review-a §18–20`）。'
    },
    {
      id: 'OBJ-L09-05', chapter: 'L09', type: 'fill', difficulty: 1,
      source: '第9讲 §1.2 & review-a §18 · 高频填空',
      prompt: '【客观填空】在方法声明头部列出该方法可能抛出的异常类型，使用的关键字是 ______（注意与方法体内抛异常对象的 `throw` 区分）。',
      expected: ['throws'],
      displayAnswer: 'throws',
      placeholder: '输入 Java 关键字',
      explanation: '`throw` 在方法体中抛出一个异常对象；`throws` 写在方法头声明可能抛出的异常类。'
    },
    {
      id: 'OBJ-L09-06', chapter: 'L09', type: 'fill', difficulty: 1,
      source: '第9讲 §2.2 · 高频填空',
      prompt: '【客观填空】Java 中用于多线程协调与互斥同步（修饰同步方法或同步代码块）的关键字是 ______。',
      expected: ['synchronized'],
      displayAnswer: 'synchronized',
      placeholder: '输入 Java 关键字',
      explanation: '`synchronized` 用于保证同一时刻只有一个线程进入受保护的临界区。'
    },

    // ==================== L10 (+4: 2 single, 2 fill) ====================
    {
      id: 'OBJ-L10-01', chapter: 'L10', type: 'single', difficulty: 1,
      source: '第10讲 §4–5 & 往年真题 选17 · 客观题抢分',
      prompt: '以下四个类全部位于 `java.io` 包中，其中属于【面向字符的输出流】且常用于把文本写入文件的是？',
      options: ['FileInputStream', 'FileOutputStream', 'FileReader', 'FileWriter'],
      answer: 3,
      explanation: '记住后缀口诀：`InputStream`/`OutputStream` 是字节流，`Reader`/`Writer` 是字符流；`Reader/Input` 是读，`Writer/Output` 是写。'
    },
    {
      id: 'OBJ-L10-02', chapter: 'L10', type: 'single', difficulty: 1,
      source: 'review-a §21 & §35 · 客观题抢分',
      prompt: '文本文件依次包含三行内容：第一行 `"north"`、第二行为空行、第三行 `"south"`。循环调用 `BufferedReader.readLine()` 四次，依次返回的值是？',
      options: [
        '"north"、null、"south"、null',
        '"north"、""、"south"、null',
        '"north"、" "、"south"、""',
        '"north"、"south"、null、null'
      ],
      answer: 1,
      explanation: '`review-a §35` 原例：空行是有效的一行，返回空字符串 `""`；读完所有行到达文件末尾才返回 `null`。'
    },
    {
      id: 'OBJ-L10-03', chapter: 'L10', type: 'fill', difficulty: 1,
      source: '第10讲 §5.2 & review-a §34 · 高频填空',
      prompt: '【客观填空】使用 `BufferedReader.readLine()` 读取文本文件，当到达文件末尾没有新内容可读时，该方法返回 ______。',
      expected: ['null'],
      displayAnswer: 'null',
      placeholder: '输入返回值',
      explanation: '读到空行返回 `""`，到达文件末尾（EOF）返回 `null`。'
    },
    {
      id: 'OBJ-L10-04', chapter: 'L10', type: 'fill', difficulty: 1,
      source: '第10讲 §5.1.1 · 高频填空',
      prompt: '【客观填空】使用字节流 `FileInputStream.read(byte[] buf)` 读取文件时，到达文件末尾会返回整数 ______。',
      expected: ['-1'],
      displayAnswer: '-1',
      placeholder: '输入整数返回值',
      explanation: '字节流/字符流的 `read(...)` 到达文件末尾固定返回 `-1`。'
    },

    // ==================== L11 (+3: 2 single, 1 fill) ====================
    {
      id: 'OBJ-L11-01', chapter: 'L11', type: 'single', difficulty: 1,
      source: '第11讲 §1.1 & review-a §22 · 客观题抢分',
      prompt: '在 Java 网络编程中，用于无连接 UDP 数据报通信的类是？',
      options: ['Socket', 'ServerSocket', 'DatagramSocket', 'InetAddress'],
      answer: 2,
      explanation: '`review-a §22` 明确点出：`Socket` 用于 TCP 客户端，`ServerSocket` 用于 TCP 服务端监听，`DatagramSocket` 用于 UDP。'
    },
    {
      id: 'OBJ-L11-02', chapter: 'L11', type: 'single', difficulty: 1,
      source: '第11讲 §1.1 · 客观题抢分',
      prompt: '网络地址 `127.0.0.1:3456` 中的 `127.0.0.1` 与 `3456` 分别表示？',
      options: [
        '远程公网服务器 IP 与协议版本号',
        '本机回环 IP 地址（localhost）与端口号',
        '子网掩码与数据包字节长度',
        '用户名与密码'
      ],
      answer: 1,
      explanation: '`127.0.0.1`（即 `localhost`）指本机回环地址，冒号后的 `3456` 是服务监听的端口号。'
    },
    {
      id: 'OBJ-L11-03', chapter: 'L11', type: 'fill', difficulty: 1,
      source: '第11讲 §2.3 & §3.1 · 高频填空',
      prompt: '【客观填空】TCP 服务器端使用 `ServerSocket` 监听端口后，调用阻塞方法 `accept()` 返回一个用于与该客户端通信的 ______ 类型对象（填类名）。',
      expected: ['Socket'],
      displayAnswer: 'Socket',
      placeholder: '输入类名',
      explanation: '`Socket client = listener.accept();` 返回已连接的 `Socket` 对象，服务器通过它获取输入输出流回复客户端。'
    },

    // ==================== L12 (+3: 2 single, 1 fill) ====================
    {
      id: 'OBJ-L12-01', chapter: 'L12', type: 'single', difficulty: 1,
      source: '第12讲 §2.1 & §3 · 客观题抢分',
      prompt: '一次标准 JDBC `SELECT` 查询操作中，涉及的三个核心对象按获取的先后顺序依次是？',
      options: [
        'ResultSet → Statement → Connection',
        'Connection → Statement → ResultSet',
        'Statement → Connection → ResultSet',
        'DriverManager → ResultSet → Connection'
      ],
      answer: 1,
      explanation: '三步曲：`DriverManager.getConnection(...)` 得 `Connection` → `conn.createStatement()` 得 `Statement` → `stmt.executeQuery(sql)` 得 `ResultSet`。'
    },
    {
      id: 'OBJ-L12-02', chapter: 'L12', type: 'single', difficulty: 1,
      source: '第12讲 §2.3 & review-a §22 · 客观题抢分',
      prompt: '刚通过 `ResultSet rs = stmt.executeQuery(sql);` 得到结果集，若【没有】先调用 `rs.next()` 就直接执行 `rs.getString("name")`，会发生什么？',
      options: [
        '正常返回第一行的 name 值',
        '返回空字符串 ""',
        '游标此时位于第一行之前尚未指向有效行，会导致抛出 SQLException',
        '自动把游标移动到第一行后返回'
      ],
      answer: 2,
      explanation: '`ResultSet` 游标初始在第一行之前，必须先调用 `rs.next()` 并确认返回 `true` 后才能调用 `getString()`/`getInt()`。'
    },
    {
      id: 'OBJ-L12-03', chapter: 'L12', type: 'fill', difficulty: 1,
      source: '第12讲 §3.1 · 高频填空',
      prompt: '【客观填空】通过 `Statement` 对象 `stmt` 执行一条 `SELECT` 查询语句并获取 `ResultSet` 结果集，应调用的方法是 `stmt.`______`(sql)`（只填方法名）。',
      expected: ['executeQuery', 'executeQuery(sql)'],
      displayAnswer: 'executeQuery',
      placeholder: '输入方法名',
      explanation: '`stmt.executeQuery(sql)` 用于执行 `SELECT` 查询并返回 `ResultSet`。'
    }
  ];

  DATA.questions.push(...extraObjectiveQs);

  // Add practical partial-credit tip to cheat sheet for subjective design questions
  DATA.cheatSheet.push({
    tag: '保底',
    title: '主观程序设计题（40分）保底拿步骤分攻略',
    rule: '① 客观题（选20+填10）+阅读（15）先稳吃 40+ 分；② 15 分数组题务必抄对题目给的方法签名，写好 `int sum = 0; for (int v : values) { if (v > 0) sum += v; } return sum;`；③ 25 分大题哪怕写不完整，也要把 `interface`、`abstract class`、`private` 字段+构造、`extends`、`super(...)`、`@Override public` 和 `Vector<父类>` 循环框架写上，每步都有步骤分！'
  });
})();
