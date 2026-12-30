(function () {
  const qs = [
    // ==================== L05 (7 题) ====================
    {
      id: 'L05-01',
      chapter: 'L05',
      type: 'single',
      difficulty: 1,
      source: '第5讲 §1 & 第4讲 §4.3.10',
      prompt: '关于子类对父类成员的继承，下列说法哪一项是正确的？',
      options: [
        '子类可以继承父类中所有的非私有（非 private）成员',
        '子类可以在自己方法内直接通过字段名读写父类的 private 字段',
        '子类只能继承父类的静态成员，不能继承实例成员',
        '父类一旦被 abstract 修饰，子类就不能继承其非私有方法'
      ],
      answer: 0,
      explanation: '子类继承父类所有非私有成员；父类的 `private` 字段虽然随对象分配内存，但子类无法直接访问，需通过父类提供的 `public`/`protected` 方法间接操作。'
    },
    {
      id: 'L05-02',
      chapter: 'L05',
      type: 'single',
      difficulty: 1,
      source: '第5讲 §3.1 & review-a §11',
      prompt: '在构造方法 `Badge(String title) { this.title = title; }` 中，`this.title` 与右侧 `title` 分别指代什么？',
      options: [
        '两者都指代当前方法的局部形参 title',
        '左侧 this.title 指当前对象的成员变量，右侧 title 指构造方法的同名形参',
        '左侧 this.title 指父类字段，右侧 title 指静态字段',
        '写法冗余，去掉 this. 效果完全相同'
      ],
      answer: 1,
      explanation: '当形参与成员变量同名时，直接写 `title` 会被局部变量遮蔽，必须用 `this.title` 明确指向当前对象的实例字段。'
    },
    {
      id: 'L05-03',
      chapter: 'L05',
      type: 'code_output',
      difficulty: 2,
      source: '第5讲 §2',
      prompt: '写出下面这段使用 `super.getInfo()` 覆盖父类方法代码的输出：',
      code: 'class PhoneCard {\n    double balance;\n    void performCharge() { balance += 100.0; }\n    String getInfo() { return "Balance: " + balance; }\n}\nclass Campus201Card extends PhoneCard {\n    String campusName;\n    void setCampusName() { campusName = "NCUT"; }\n    String getInfo() {\n        return "CampusName: " + campusName + ", " + super.getInfo();\n    }\n}\npublic class Main {\n    public static void main(String[] args) {\n        Campus201Card card = new Campus201Card();\n        card.setCampusName();\n        card.performCharge();\n        System.out.println(card.getInfo());\n    }\n}',
      expected: ['CampusName: NCUT, Balance: 100.0'],
      displayAnswer: 'CampusName: NCUT, Balance: 100.0',
      placeholder: '请输入输出结果（多行可换行或用 / 分隔）',
      trace: [
        '`card.setCampusName()` 将 `campusName` 设为 `"NCUT"`。',
        '`card.performCharge()` 调用继承自 `PhoneCard` 的方法，`balance` 从 `0.0` 增加到 `100.0`。',
        '`card.getInfo()` 调用子类覆盖版本，其中 `super.getInfo()` 返回 `"Balance: 100.0"`。',
        '拼接后输出 `CampusName: NCUT, Balance: 100.0`。'
      ],
      explanation: '子类覆盖父类方法后，若仍想复用父类原有的实现，可通过 `super.方法名()` 显式调用父类版本。'
    },
    {
      id: 'L05-04',
      chapter: 'L05',
      type: 'single',
      difficulty: 1,
      source: '第5讲 §3.2 & review-a §16',
      prompt: '下列哪一项【不是】关键字 `super` 的合法用途？',
      options: [
        '在子类构造方法的首行调用父类的构造方法 super(...)',
        '在子类实例方法中调用被子类覆盖的父类方法 super.method()',
        '在子类实例方法中访问被子类同名字段隐藏的父类非私有字段 super.field',
        '在 static 静态方法中通过 super.method() 调用父类实例方法'
      ],
      answer: 3,
      explanation: '`super`（和 `this` 一样）与具体对象实例绑定，不能在 `static` 静态上下文中使用。'
    },
    {
      id: 'L05-05',
      chapter: 'L05',
      type: 'judge',
      difficulty: 1,
      source: '第6讲 §11.1',
      prompt: '判断正误：在 Java 中，一个类可以使用 `class C extends A, B` 的语法同时直接继承两个父类。',
      options: ['正确', '错误'],
      answer: 1,
      explanation: '错误。Java 的类继承严格实行单继承，一个类最多只能有一个直接父类；多态扩展通过 `implements` 实现多个接口完成。'
    },
    {
      id: 'L05-06',
      chapter: 'L05',
      type: 'single',
      difficulty: 2,
      source: '第5讲 §1',
      prompt: '当子类中声明了一个与父类同名的非私有成员变量时，称为？',
      options: ['方法的重载', '域的隐藏（Field Hiding）', '抽象化', '自动装箱'],
      answer: 1,
      explanation: '子类定义与父类同名的成员变量会隐藏父类字段，直接访问变量名默认访问子类字段，需访问父类字段时使用 `super.字段名`。'
    },
    {
      id: 'L05-07',
      chapter: 'L05',
      type: 'single',
      difficulty: 2,
      source: '第4讲 §4.3.10',
      prompt: '已知 `abstract class SuperAbstractTest` 中有 `private String str = "Test";` 和 `public void outputTest() { System.out.println(str); }`。子类 `Test extends SuperAbstractTest` 中可以怎样正确输出 `str`？',
      options: [
        '直接在子类中写 System.out.println(test.str);',
        '直接在子类中写 System.out.println(super.str);',
        '通过调用继承来的公开方法 test.outputTest(); 间接输出',
        '抽象类不能包含 private 字段，以上代码本身就无法编译'
      ],
      answer: 2,
      explanation: '抽象类可以有 `private` 字段，子类虽不能直接访问 `test.str` 或 `super.str`，但完全可以通过继承来的 `public` 方法 `outputTest()` 读写它。'
    },

    // ==================== L06 (14 题) ====================
    {
      id: 'L06-01',
      chapter: 'L06',
      type: 'single',
      difficulty: 1,
      source: '第6讲 §4.1 & review-a §13',
      prompt: '关于方法重载（Overload）与方法重写（Override）的判定阶段，下列描述正确的是？',
      options: [
        '重载在编译时根据可见签名和参数列表选择，重写在运行时按对象实际类型选择实现',
        '重载在运行时按实际类型选择，重写在编译时按参数列表选择',
        '重载和重写都只在编译时决定',
        '重载和重写都只在运行时决定'
      ],
      answer: 0,
      explanation: '重载（同类同名不同参）在编译期静态绑定；重写（父子类同签名实例方法）在运行期依据对象实际类型动态分派。'
    },
    {
      id: 'L06-02',
      chapter: 'L06',
      type: 'judge',
      difficulty: 1,
      source: 'review-a §13',
      prompt: '判断正误：在同一个类中，如果两个方法名字相同、参数列表也完全相同，仅仅改变它们的返回类型（例如一个返回 int，一个返回 double），可以构成合法的方法重载。',
      options: ['正确', '错误'],
      answer: 1,
      explanation: '错误。仅改变返回类型不能构成方法重载，编译时会报方法重复定义错误；重载必须使参数列表（参数个数、类型或顺序）不同。'
    },
    {
      id: 'L06-03',
      chapter: 'L06',
      type: 'single',
      difficulty: 2,
      source: '第6讲 §3.1',
      prompt: '父类 `Person` 中定义了 `public void sayHello()`，子类 `Chinese` 重写该方法时，下列哪项写法会【编译失败】？',
      options: [
        'public void sayHello() { ... }',
        '@Override public void sayHello() { ... }',
        'void sayHello() { ... }',
        'public final void sayHello() { ... }'
      ],
      answer: 2,
      explanation: '重写规则明确要求：子类方法的访问权限不能比父类更严格（不能缩小访问权限）。父类是 `public`，子类省略修饰符变成默认权限会编译报错。'
    },
    {
      id: 'L06-04',
      chapter: 'L06',
      type: 'single',
      difficulty: 2,
      source: 'review-a §14 & §32',
      prompt: '阅读下列代码，判断两处调用 `display.mode()` 与 `display.mode(2)` 的结果：',
      code: 'class Screen {\n    String mode() { return "text"; }\n}\nclass TouchScreen extends Screen {\n    @Override\n    String mode() { return "touch"; }\n    String mode(int level) { return "touch " + level; }\n}\n// 测试代码中：\nScreen display = new TouchScreen();\nSystem.out.println(display.mode());    // 语句 1\nSystem.out.println(display.mode(2));   // 语句 2',
      options: [
        '语句 1 输出 "text"，语句 2 输出 "touch 2"',
        '语句 1 输出 "touch"，语句 2 无法通过编译',
        '语句 1 输出 "touch"，语句 2 输出 "touch 2"',
        '语句 1 与语句 2 都无法通过编译'
      ],
      answer: 1,
      explanation: '调用分两步：先看声明类型 `Screen` 检查签名。`Screen` 有无参 `mode()`，故语句 1 编译通过且运行时按实际类型 `TouchScreen` 输出 `"touch"`；`Screen` 没有 `mode(int)`，故语句 2 编译失败。'
    },
    {
      id: 'L06-05',
      chapter: 'L06',
      type: 'code_output',
      difficulty: 2,
      source: '第6讲 §5',
      prompt: '阅读下列多态数组代码，写出两行输出结果（用 `/` 或换行分隔）：',
      code: 'class Person {\n    String greet() { return "Hello"; }\n}\nclass Chinese extends Person {\n    String greet() { return "NiHao"; }\n}\nclass British extends Person {\n    String greet() { return "Hi"; }\n}\npublic class Main {\n    public static void main(String[] args) {\n        Person[] p = { new Chinese(), new British() };\n        for (Person one : p) {\n            System.out.println(one.greet());\n        }\n    }\n}',
      expected: ['NiHao\nHi', 'NiHao / Hi', 'NiHao/Hi'],
      displayAnswer: 'NiHao\nHi',
      placeholder: '请输入输出结果（多行可换行或用 / 分隔）',
      trace: [
        '`p[0]` 声明类型为 `Person`，实际类型为 `Chinese`，调用 `greet()` 执行 `Chinese` 重写版本输出 `NiHao`。',
        '`p[1]` 声明类型为 `Person`，实际类型为 `British`，调用 `greet()` 执行 `British` 重写版本输出 `Hi`。'
      ],
      explanation: '父类数组可统一存放不同子类对象，循环遍历调用共同方法时由运行期多态分派到各子类重写实现。'
    },
    {
      id: 'L06-06',
      chapter: 'L06',
      type: 'single',
      difficulty: 2,
      source: '第6讲 §5.2',
      prompt: '已知 `Chinese extends Person`，且 `setPinyin(String)` 仅定义在 `Chinese` 类中。执行 `Person p = new Chinese("张三"); p.setPinyin("Zhang San");` 会怎样？',
      options: [
        '编译运行正常，因为 p 实际指向 Chinese 对象',
        '编译报错：cannot find symbol（在 Person 类中找不到 setPinyin 方法）',
        '编译通过，运行时抛出 ClassCastException',
        '编译通过，但 setPinyin 什么都不做'
      ],
      answer: 1,
      explanation: '父类引用只能直接访问声明类型（`Person`）中可见的成员，不能直接调用子类特有方法；如需调用，应在 `instanceof` 检查后向下转型为 `Chinese`。'
    },
    {
      id: 'L06-07',
      chapter: 'L06',
      type: 'single',
      difficulty: 2,
      source: '第6讲 §5.1',
      prompt: '执行 `Person p = new Person("张三"); Chinese c = (Chinese) p;` 会发生什么？',
      options: [
        '编译失败，语法不允许把 Person 强转为子类 Chinese',
        '编译运行均成功，c 的 pinyin 自动为 null',
        '编译通过，但运行时抛出 ClassCastException',
        '编译通过，运行时抛出 NullPointerException'
      ],
      answer: 2,
      explanation: '强转语法上允许父子类之间写 `(Chinese) p`，但 `p` 指向的实际对象是 `Person` 而不是 `Chinese`，运行时类型不兼容会抛出 `ClassCastException`。'
    },
    {
      id: 'L06-08',
      chapter: 'L06',
      type: 'code_output',
      difficulty: 2,
      source: '第6讲 §5.3',
      prompt: '已知 `Chinese` 与 `British` 均继承自 `Person`，写出下列代码的输出（3 个布尔值用空格分隔）：',
      code: 'Person p = new Chinese();\nSystem.out.println(\n    (p instanceof Person) + " " +\n    (p instanceof Chinese) + " " +\n    (p instanceof British)\n);',
      expected: ['true true false'],
      displayAnswer: 'true true false',
      placeholder: '请输入输出结果（多行可换行或用 / 分隔）',
      trace: [
        '`p` 的实际对象是 `Chinese`，它是 `Person` 的子类实例，故 `p instanceof Person` 为 `true`。',
        '`p instanceof Chinese` 为 `true`。',
        '`Chinese` 与 `British` 是兄弟类无继承关系，故 `p instanceof British` 为 `false`。'
      ],
      explanation: '`instanceof` 在运行时检查对象是否是目标类型或其子类实例，常用于在向下转型前保障类型安全。'
    },
    {
      id: 'L06-09',
      chapter: 'L06',
      type: 'code_output',
      difficulty: 2,
      source: '第6讲 §7.2',
      prompt: '观察下面子类构造方法未显式写 `super(...)` 时的代码，写出两行输出（用 `/` 或换行分隔）：',
      code: 'class Person {\n    private String name;\n    Person() { System.out.println("P0"); }\n    void setName(String name) { this.name = name; }\n    String getName() { return name; }\n}\nclass Chinese extends Person {\n    Chinese(String name) {\n        setName(name);\n    }\n}\npublic class Main {\n    public static void main(String[] args) {\n        Chinese c = new Chinese("Zhang");\n        System.out.println(c.getName());\n    }\n}',
      expected: ['P0\nZhang', 'P0 / Zhang', 'P0/Zhang'],
      displayAnswer: 'P0\nZhang',
      placeholder: '请输入输出结果（多行可换行或用 / 分隔）',
      trace: [
        '`Chinese(String name)` 首行未显式调用 `super(...)` 或 `this(...)`，编译器自动插入 `super();`。',
        '先执行父类 `Person()` 打印 `P0`。',
        '再执行 `setName("Zhang")`，最后 `main` 打印 `Zhang`。'
      ],
      explanation: '只要子类构造方法没有显式写出 `super(...)` 或 `this(...)`，编译器就会在首行隐式插入父类无参构造调用 `super()`。'
    },
    {
      id: 'L06-10',
      chapter: 'L06',
      type: 'single',
      difficulty: 2,
      source: '第6讲 §7',
      prompt: '如果父类 `Device` 只定义了带参构造方法 `Device(int hours)` 而没有定义无参构造方法，那么子类 `Light extends Device` 的构造方法必须如何编写？',
      options: [
        '不需要做任何处理，编译器会自动跳过父类构造方法',
        '必须在子类构造方法的第一条语句显式调用 super(hours)',
        '可以在子类构造方法末尾任意位置调用 super(hours)',
        '子类无法继承没有无参构造方法的父类'
      ],
      answer: 1,
      explanation: '父类无无参构造时，编译器隐式插入的 `super()` 会找不到匹配构造而报错，因此子类构造首行必须显式调用父类合适的 `super(...)`。'
    },
    {
      id: 'L06-11',
      chapter: 'L06',
      type: 'single',
      difficulty: 1,
      source: '第6讲 §9.1',
      prompt: '关于成员变量（域）与局部变量的初始化规则，下列哪项表述正确？',
      options: [
        '成员变量与局部变量在声明后都会自动获得默认值 0/false/null',
        '成员变量在创建对象时自动获得默认值（数值 0、boolean 为 false、引用为 null）；局部变量使用前必须显式赋值，否则编译出错',
        '局部变量会自动赋默认值，成员变量必须手动赋初值',
        '只有 static 变量有默认值，实例成员变量没有默认值'
      ],
      answer: 1,
      explanation: '第 6 讲实验 9.1 验证：未初始化的局部变量在读取时会直接触发编译错误 `variable might not have been initialized`，而类成员变量（无论实例还是静态）都会自动赋予类型默认值。'
    },
    {
      id: 'L06-12',
      chapter: 'L06',
      type: 'single',
      difficulty: 2,
      source: '第6讲 §9.2–9.4',
      prompt: '使用 `new Test()` 创建对象时，对象实例属性的初始化按先后顺序分为哪三步？',
      options: [
        '执行构造方法 → 显式初始化 → 赋默认值',
        '分配内存赋默认值 → 执行显式初始化 → 执行构造方法中的初始化',
        '显式初始化 → 分配内存赋默认值 → 执行构造方法',
        '只执行构造方法，不会有默认值和显式初始化'
      ],
      answer: 1,
      explanation: '对象初始化三步曲：① 分配内存并赋予类型默认值（0/false/null）；② 执行声明处的显式初始化（如 `boolean b = true;`）；③ 执行构造方法体内的初始化赋值。'
    },
    {
      id: 'L06-13',
      chapter: 'L06',
      type: 'single',
      difficulty: 2,
      source: '第6讲 §11 & review-a §16',
      prompt: '关于 Java 接口（`interface`）与抽象类（`abstract class`），下列哪项说法是【错误】的？',
      options: [
        '一个类只能 extends 一个父类，但可以 implements 多个接口',
        '抽象类可以有普通成员变量、普通方法和构造方法，只是不能直接实例化',
        '非抽象类实现接口中的抽象方法时，必须显式使用 public 修饰符',
        '接口可以用普通的 new 接口名() 语句直接创建实例对象'
      ],
      answer: 3,
      explanation: '接口与抽象类都不能直接用 `new 类型名()` 实例化；实现接口方法时由于接口方法默认 `public abstract`，实现类必须显式标为 `public` 以免缩小访问权限。'
    },
    {
      id: 'L06-14',
      chapter: 'L06',
      type: 'single',
      difficulty: 1,
      source: '第6讲 §12',
      prompt: '关于 Java 源文件中的 `package` 与 `import` 语句，下列规则正确的是？',
      options: [
        'package 语句可以出现多次，也可以写在 import 语句之后',
        '若存在 package 语句，它必须是源文件的第一条语句且最多只能有一条；import 可有多条且须位于所有类定义之前',
        '一个源文件最多只能写一条 import 语句',
        '没有 package 语句的源文件无法编译通过'
      ],
      answer: 1,
      explanation: '没有 `package` 的类属于无名包，可以正常编译；若写 `package`，必须位于首条语句且只能有一条；`import` 数量不限但须在所有类定义之前。'
    },

    // ==================== L07 (11 题) ====================
    {
      id: 'L07-01',
      chapter: 'L07',
      type: 'single',
      difficulty: 1,
      source: '第7讲 §1.1',
      prompt: '若自定义类 `TestObject` 没有重写 `Object` 类的 `equals()` 方法，使用 `clone()` 复制得到 `obj2 = (TestObject) obj1.clone()` 后，表达式 `obj1.equals(obj2)` 的结果是？',
      options: ['true，因为两个对象的字段值相同', 'false，因为 Object 默认 equals 比较的是引用地址是否同一对象', '编译错误，Object 没有 equals 方法', '运行时抛出 ClassCastException'],
      answer: 1,
      explanation: '第 7 讲 §1.1.2 演示：`clone()` 创建了新的独立对象，而 `Object.equals()` 默认只比较引用相等性（`this == obj`），因此返回 `false`。'
    },
    {
      id: 'L07-02',
      chapter: 'L07',
      type: 'code_output',
      difficulty: 2,
      source: '第7讲 §1.2',
      prompt: '写出下列两行关于 `Integer` 包装类的输出结果（两行用 `/` 或换行分隔）：',
      code: 'System.out.println(Integer.parseInt("123") + 123);\nSystem.out.println(Integer.valueOf(123).toString() + 123);',
      expected: ['246\n123123', '246 / 123123', '246/123123'],
      displayAnswer: '246\n123123',
      placeholder: '请输入输出结果（多行可换行或用 / 分隔）',
      trace: [
        '第 1 行：`Integer.parseInt("123")` 返回基本类型 `int` 123，`123 + 123` 做算术加法得 `246`。',
        '第 2 行：`toString()` 返回字符串 `"123"`，与 `123` 做字符串拼接得 `"123123"`。'
      ],
      explanation: '`parseInt` 返回基本整型做算术加法；`toString()` 返回 `String`，后续 `+` 变为字符串连接。'
    },
    {
      id: 'L07-03',
      chapter: 'L07',
      type: 'code_output',
      difficulty: 2,
      source: '第2讲 §3.3.1 & 第7讲 §1.3',
      prompt: '写出以下三行 `Math` 取整方法的输出结果（用 `/` 或换行分隔）：',
      code: 'System.out.println(Math.ceil(-1.1));\nSystem.out.println(Math.floor(-1.9));\nSystem.out.println(Math.round(-0.5));',
      expected: ['-1.0\n-2.0\n0', '-1.0 / -2.0 / 0', '-1.0/-2.0/0'],
      displayAnswer: '-1.0\n-2.0\n0',
      placeholder: '请输入输出结果（多行可换行或用 / 分隔）',
      trace: [
        '`Math.ceil(-1.1)` 向上（正无穷方向）取整，返回 `double` `-1.0`。',
        '`Math.floor(-1.9)` 向下（负无穷方向）取整，返回 `double` `-2.0`。',
        '`Math.round(x)` 等价于 `Math.floor(x + 0.5)`，`-0.5 + 0.5 = 0.0`，返回 `long` `0`（注意不是 -1！）。'
      ],
      explanation: '`Math.round(-0.5)` 等于 `0` 是课件重点演示的边界细节（`-0.5000001` 才会四舍五入到 `-1`）。'
    },
    {
      id: 'L07-04',
      chapter: 'L07',
      type: 'code_output',
      difficulty: 1,
      source: 'review-a §17',
      prompt: '写出下面这段 `Vector` 操作的输出结果（两行用 `/` 或换行分隔）：',
      code: 'Vector<String> rooms = new Vector<>();\nrooms.add("east");\nrooms.add("west");\nrooms.add("north");\nrooms.remove(0);\nSystem.out.println(rooms.get(0));\nSystem.out.println(rooms.size());',
      expected: ['west\n2', 'west / 2', 'west/2'],
      displayAnswer: 'west\n2',
      placeholder: '请输入输出结果（多行可换行或用 / 分隔）',
      trace: [
        '依次添加后列表为 `["east", "west", "north"]`。',
        '`rooms.remove(0)` 删除下标 0 的 `"east"`，后面元素整体前移，变为 `["west", "north"]`。',
        '`rooms.get(0)` 返回 `"west"`，`rooms.size()` 返回 `2`。'
      ],
      explanation: '`Vector.remove(int index)` 按下标删除后，后续元素会自动向前移动填补空位，下标随之改变。'
    },
    {
      id: 'L07-05',
      chapter: 'L07',
      type: 'code_output',
      difficulty: 3,
      source: '第7讲 §2.2',
      prompt: '仔细区分 `remove(int index)` 与 `remove(Object o)`，写出下列代码的输出：',
      code: 'Vector<Integer> v = new Vector<>();\nfor (int i = 1; i <= 5; i++) v.add(i);\nv.remove(3);\nv.add(3);\nv.remove(Integer.valueOf(3));\nSystem.out.println(v);',
      expected: ['[1, 2, 5, 3]', '[1,2,5,3]'],
      displayAnswer: '[1, 2, 5, 3]',
      placeholder: '请输入输出结果（多行可换行或用 / 分隔）',
      trace: [
        '循环结束后 `v = [1, 2, 3, 4, 5]`。',
        '`v.remove(3)` 匹配 `remove(int index)`，删除下标 3 的元素 `4` → `[1, 2, 3, 5]`。',
        '`v.add(3)` 在末尾追加 `3` → `[1, 2, 3, 5, 3]`。',
        '`v.remove(Integer.valueOf(3))` 匹配 `remove(Object o)`，删除首次出现的元素值 `3` → `[1, 2, 5, 3]`。'
      ],
      explanation: '当泛型是 `Integer` 时，传入基本类型 `int` 调用的是按**下标**删除，传入 `Integer` 对象调用的才是按**元素值**删除首个匹配项。'
    },
    {
      id: 'L07-06',
      chapter: 'L07',
      type: 'single',
      difficulty: 2,
      source: '第7讲 §2.3',
      prompt: '已知 `Vector<Integer> v` 当前为 `[12, 23, 22]`，执行 `Integer res = v.set(0, 21);` 后，`res` 的值与 `v` 的内容分别是？',
      options: [
        'res 为 21，v 为 [21, 23, 22]',
        'res 为 12，v 为 [21, 23, 22]',
        'res 为 0，v 为 [21, 12, 23, 22]',
        'set() 返回 void，无法赋值给 res'
      ],
      answer: 1,
      explanation: '`Vector.set(int index, E element)` 用新元素替换指定位置的元素，并**返回被替换掉的旧元素**（12）。'
    },
    {
      id: 'L07-07',
      chapter: 'L07',
      type: 'single',
      difficulty: 1,
      source: '第7讲 §2.5',
      prompt: '对比 Java 数组与 `Vector` 向量类，下列说法哪一项是【错误】的？',
      options: [
        '数组一旦创建长度固定，而 Vector 的容量和元素个数可以动态增减',
        '数组既可存放基本数据类型也可存放引用类型，而 Vector 只能存放引用类型对象',
        '获取数组长度用属性 arr.length，获取 Vector 元素个数用方法 vec.size()',
        'Vector 不支持泛型，必须把元素强转为 String 才能添加'
      ],
      answer: 3,
      explanation: '`Vector` 支持泛型（如 `Vector<Device>`、`Vector<String>`），可在编译期约束元素类型并省去取出时的显式强转。'
    },
    {
      id: 'L07-08',
      chapter: 'L07',
      type: 'code_output',
      difficulty: 1,
      source: '第7讲 §3.1–3.2 & review-a §10',
      prompt: '写出下列四条字符串方法调用的输出结果（用 `/` 或换行分隔）：',
      code: 'String label = "robot";\nSystem.out.println(label.charAt(2));\nSystem.out.println("".isEmpty());\nSystem.out.println(" ".isEmpty());\nSystem.out.println("你好！".length());',
      expected: ['b\ntrue\nfalse\n3', 'b / true / false / 3', 'b/true/false/3'],
      displayAnswer: 'b\ntrue\nfalse\n3',
      placeholder: '请输入输出结果（多行可换行或用 / 分隔）',
      trace: [
        '`"robot"` 下标 0=r, 1=o, 2=b，故 `charAt(2)` 为 `b`。',
        '`""` 长度为 0，`isEmpty()` 为 `true`。',
        '`" "` 含一个空格，长度为 1，`isEmpty()` 为 `false`。',
        '`"你好！"` 有 3 个 Unicode 字符，`length()` 返回 `3`。'
      ],
      explanation: '`isEmpty()` 仅判断 `length() == 0`，包含空格的字符串不是空串；中文字符串 `length()` 按字符数统计。'
    },
    {
      id: 'L07-09',
      chapter: 'L07',
      type: 'single',
      difficulty: 1,
      source: 'review-a §10',
      prompt: '若 `String s = null;`，直接执行 `if (s.isEmpty())` 会导致什么后果？',
      options: [
        '条件判定为 true',
        '条件判定为 false',
        '编译失败',
        '运行时抛出 NullPointerException'
      ],
      answer: 3,
      explanation: '`null` 表示没有指向任何字符串对象，对 `null` 调用实例方法会立刻抛出 `NullPointerException`。正确写法是先判空：`if (s != null && !s.isEmpty())`。'
    },
    {
      id: 'L07-10',
      chapter: 'L07',
      type: 'code_output',
      difficulty: 2,
      source: '第7讲 §3.3',
      prompt: '阅读下列 `substring` 与 `endsWith` 代码，写出输出结果：',
      code: 'String code = "NCUT-2026X";\nString sub = code.substring(0, 9);\nSystem.out.println(sub + ":" + sub.endsWith("6"));',
      expected: ['NCUT-2026:true'],
      displayAnswer: 'NCUT-2026:true',
      placeholder: '请输入输出结果（多行可换行或用 / 分隔）',
      trace: [
        '`substring(0, 9)` 左闭右开，取下标 0 到 8 共 9 个字符：`"NCUT-2026"`（不包含下标 9 的 `\'X\'`）。',
        '`"NCUT-2026".endsWith("6")` 返回 `true`。',
        '输出 `NCUT-2026:true`。'
      ],
      explanation: '`String.substring(beginIndex, endIndex)` 采用左闭右开区间 `[begin, end)`，截取长度为 `end - begin`。'
    },
    {
      id: 'L07-11',
      chapter: 'L07',
      type: 'design',
      difficulty: 2,
      source: '第7讲 §2 & review-a §17',
      prompt: '【Vector 与判空实操】编写静态方法 `static int countNonEmpty(Vector<String> items)`：\n遍历 `Vector<String>`，安全统计所有既不为 `null` 也不是空字符串（`length() > 0`）的元素个数并返回；注意考虑 `items` 本身可能为 `null` 的边界情况。',
      starterCode: 'import java.util.Vector;\n\nstatic int countNonEmpty(Vector<String> items) {\n    // 在此编写代码\n}',
      checklist: [
        '若 `items == null`，直接返回 `0` 防止空指针异常',
        '定义计数器 `int count = 0;` 并通过增强 `for` 或 `size()/get(i)` 遍历',
        '判断每个元素时先判 `s != null`，再用 `&& !s.isEmpty()`（顺序不可颠倒）',
        '满足条件时 `count++`，最后 `return count;`'
      ],
      referenceCode: 'import java.util.Vector;\n\nstatic int countNonEmpty(Vector<String> items) {\n    if (items == null) {\n        return 0;\n    }\n    int count = 0;\n    for (int i = 0; i < items.size(); i++) {\n        String s = items.get(i);\n        if (s != null && !s.isEmpty()) {\n            count++;\n        }\n    }\n    return count;\n}',
      explanation: '本题综合了 `Vector` 遍历、`null` 防御与短路逻辑 `&&` 的顺序要点：`s != null` 必须写在 `!s.isEmpty()` 前面。'
    },

    // ==================== L08 (9 题) ====================
    {
      id: 'L08-01',
      chapter: 'L08',
      type: 'code_output',
      difficulty: 1,
      source: '第8讲 §1.1',
      prompt: '已知递归斐波那契方法如下，调用 `f(6)` 的返回值是多少？',
      code: 'static long f(int n) {\n    if (n == 0 || n == 1) {\n        return n;\n    }\n    return f(n - 1) + f(n - 2);\n}',
      expected: ['8'],
      displayAnswer: '8',
      placeholder: '请输入输出结果（多行可换行或用 / 分隔）',
      trace: [
        'F(0)=0, F(1)=1',
        'F(2)=1, F(3)=2, F(4)=3, F(5)=5',
        'F(6) = F(5) + F(4) = 5 + 3 = 8'
      ],
      explanation: '从 `F(0)=0, F(1)=1` 递推：`0, 1, 1, 2, 3, 5, 8`，因此 `f(6) == 8`。'
    },
    {
      id: 'L08-02',
      chapter: 'L08',
      type: 'single',
      difficulty: 1,
      source: '第8讲 §1',
      prompt: '编写正确的递归方法时，如果缺少了“递归终止条件（基线条件）”，运行时通常会发生什么？',
      options: [
        '自动返回 0',
        '无限递归调用导致栈溢出（StackOverflowError）',
        '编译器自动插入 return 0;',
        '转为普通 for 循环执行'
      ],
      answer: 1,
      explanation: '递归方法必须具备明确的终止条件，并使每次递归调用向终止条件收敛，否则调用栈持续增长引发 `StackOverflowError`。'
    },
    {
      id: 'L08-03',
      chapter: 'L08',
      type: 'single',
      difficulty: 2,
      source: '第8讲 §2.1',
      prompt: '课件中的冒泡排序带有提前结束优化 `if (exchangeCount[i] == 0) break;`。若输入数组本身已经完全升序 `{1, 2, 3, 4, 5, 6, 7, 8, 9, 10}`，外层循环共执行几趟即结束？',
      options: ['0 趟', '1 趟', '9 趟', '10 趟'],
      answer: 1,
      explanation: '第 1 趟（`i = 0`）扫描相邻元素后未发生任何交换，`exchangeCount[0] == 0`，触发 `break` 提前结束排序。'
    },
    {
      id: 'L08-04',
      chapter: 'L08',
      type: 'code_output',
      difficulty: 2,
      source: '第8讲 §2.1',
      prompt: '对数组 `{27, 8, 59, 44, 1}` 执行升序冒泡排序，经过【第 1 趟】外层循环后，数组元素依次为（用空格分隔 5 个数字）：',
      code: 'for (int j = 0; j < array.length - 1; j++) {\n    if (array[j] > array[j + 1]) {\n        int temp = array[j];\n        array[j] = array[j + 1];\n        array[j + 1] = temp;\n    }\n}',
      expected: ['8 27 44 1 59', '8,27,44,1,59', '8, 27, 44, 1, 59'],
      displayAnswer: '8 27 44 1 59',
      placeholder: '请输入输出结果（多行可换行或用 / 分隔）',
      trace: [
        'j=0: 27>8 交换 → {8, 27, 59, 44, 1}',
        'j=1: 27<59 不换 → {8, 27, 59, 44, 1}',
        'j=2: 59>44 交换 → {8, 27, 44, 59, 1}',
        'j=3: 59>1 交换 → {8, 27, 44, 1, 59}（最大值 59 冒泡到末尾）'
      ],
      explanation: '升序冒泡排序每趟通过相邻比较交换，把当前未排区间的最大值“沉”到区间最右侧。'
    },
    {
      id: 'L08-05',
      chapter: 'L08',
      type: 'single',
      difficulty: 1,
      source: '第8讲 §2.2',
      prompt: '下列哪一段描述精准对应【选择排序】的核心思想？',
      options: [
        '每次相邻元素两两比较，逆序就立刻交换',
        '每趟在未排序区间中选出最小元素的下标 minIndex，一趟扫描结束后再与区间首位 array[i] 交换',
        '将当前元素不断向左与已排好的元素比较并后移，直到找到插入位置',
        '每次从数组中间元素开始比较并折半缩小范围'
      ],
      answer: 1,
      explanation: '选择排序每趟先找最小值的下标 `minIndex`，扫描完整趟后只做一次交换放入 `array[i]`。'
    },
    {
      id: 'L08-06',
      chapter: 'L08',
      type: 'single',
      difficulty: 2,
      source: '第8讲 §2.3',
      prompt: '对已经升序排列的数组 `{1, 2, 3, 4, 5, 6, 7, 8, 9, 10}` 执行课件中的升序【插入排序】，总共发生多少次元素后移（`array[j + 1] = array[j]`）？',
      options: ['0 次', '9 次', '45 次', '10 次'],
      answer: 0,
      explanation: '第 8 讲 §2.3 演示：数组已升序时，每轮 `array[j] > current` 均不成立，立即执行 `else break;`，每趟后移次数均为 0。'
    },
    {
      id: 'L08-07',
      chapter: 'L08',
      type: 'single',
      difficulty: 1,
      source: '第8讲 §3.2',
      prompt: '使用对分查找（二分查找）算法在数组中查找目标值 `key`，必须满足的前提条件以及循环继续的条件分别是？',
      options: [
        '数组必须有序；while (low <= high)',
        '数组可以无序；while (low < high)',
        '数组长度必须为偶数；while (low != high)',
        '数组元素必须全部大于 0；while (mid >= 0)'
      ],
      answer: 0,
      explanation: '二分查找前提是数组已经有序；迭代查找条件应为 `low <= high`（包含区间仅剩一个元素 `low == high` 的情况）。'
    },
    {
      id: 'L08-08',
      chapter: 'L08',
      type: 'code_output',
      difficulty: 2,
      source: '第8讲 §3.2',
      prompt: '对有序数组 `{1, 2, 3, 4, 5, 6, 7, 8, 9, 10}` 执行二分查找 `key = 6`（`mid = (low + high) / 2`），请写出每次迭代算出的 `mid` 序列（用空格或 `,` 分隔）：',
      code: 'int[] array = {1, 2, 3, 4, 5, 6, 7, 8, 9, 10};\nint low = 0, high = array.length - 1, key = 6;\nwhile (low <= high) {\n    int mid = (low + high) / 2;\n    System.out.print(mid + " ");\n    if (array[mid] == key) break;\n    else if (array[mid] < key) low = mid + 1;\n    else high = mid - 1;\n}',
      expected: ['4 7 5', '4,7,5', '4, 7, 5'],
      displayAnswer: '4 7 5',
      placeholder: '请输入输出结果（多行可换行或用 / 分隔）',
      trace: [
        '第 1 轮：low=0, high=9 → mid=(0+9)/2=4，array[4]=5 < 6 → low = 5',
        '第 2 轮：low=5, high=9 → mid=(5+9)/2=7，array[7]=8 > 6 → high = 6',
        '第 3 轮：low=5, high=6 → mid=(5+6)/2=5，array[5]=6 == 6 → 命中退出！'
      ],
      explanation: '逐步跟踪 `low`、`high` 和 `mid`：下标依次检查 `4 → 7 → 5`，最终返回索引 5。'
    },
    {
      id: 'L08-09',
      chapter: 'L08',
      type: 'design',
      difficulty: 2,
      source: '第8讲 §3.2',
      prompt: '【算法设计实战】手写迭代版二分查找静态方法 `static int binarySearch(int[] array, int key)`：\n在升序数组 `array` 中查找 `key`，找到则返回对应下标，未找到则返回 `-1`。',
      starterCode: 'static int binarySearch(int[] array, int key) {\n    // 初始化 low、high，编写 while 循环\n}',
      checklist: [
        '正确初始化 `int low = 0; int high = array.length - 1;`',
        '循环条件写作 `while (low <= high)`（包含等号）',
        '计算中点 `int mid = (low + high) / 2;`（或 `low + (high - low) / 2`）',
        '三分支处理：`==` 返回 `mid`，`array[mid] < key` 更新 `low = mid + 1`，否则 `high = mid - 1`',
        '循环结束后未找到时 `return -1;`'
      ],
      referenceCode: 'static int binarySearch(int[] array, int key) {\n    int low = 0;\n    int high = array.length - 1;\n    while (low <= high) {\n        int mid = (low + high) / 2;\n        if (array[mid] == key) {\n            return mid;\n        } else if (array[mid] < key) {\n            low = mid + 1;\n        } else {\n            high = mid - 1;\n        }\n    }\n    return -1;\n}',
      explanation: '务必牢记边界：`high = array.length - 1`、条件 `low <= high`、缩小范围用 `mid + 1` 和 `mid - 1`（避免死循环）。'
    }
  ];

  window.JAVA_REVIEW_DATA.questions.push(...qs);
})();
