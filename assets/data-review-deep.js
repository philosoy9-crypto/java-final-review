(function () {
  const DATA = window.JAVA_REVIEW_DATA;

  DATA.reviewDeepGuide = {
    title: '📚 期末复习专题 · 全书五大单元深度知识精讲（对标 review-a + 真题 100 分）',
    subtitle: '把 12 讲正课 + review-a 浓缩为“原理拆解 + 易混红黑表 + 反例代码 + 题型踩分策略”，考前通读一遍彻底打通任督二脉！',

    unitGuides: [
      {
        id: 'U1',
        unit: '第一知识单元（第 1 讲）',
        weight: '预计 4～8 分（选择 / 简答备选）',
        title: 'Java 平台架构、编译运行机制与语言特点',
        sections: [
          {
            heading: '1. JDK / JRE / JVM 三层包含关系与职责',
            points: [
              '**包含层次**：`JDK ⊃ JRE ⊃ JVM`（大包小，别写反！）。',
              '**JDK（开发工具包）**：面向开发者，包含 `javac` 编译器、`javadoc` 等工具以及完整的 JRE。只装 JRE 不能编译 `.java`，只能运行 `.class`。',
              '**JRE（运行环境）**：提供运行 Java 程序所需的核心类库与 JVM。',
              '**JVM（Java 虚拟机）**：加载并执行平台无关的 `.class` 字节码，屏蔽不同操作系统的硬件与指令集差异——这正是 Java 实现“一次编译，到处运行”的根本机制。'
            ]
          },
          {
            heading: '2. 编译与执行命令（高频细节）',
            points: [
              '**两步命令**：先 `javac Hello.java` 生成 `Hello.class`，再 `java Hello` 启动（**绝不能**写成 `java Hello.class`！）。',
              '**不重编回源码**：运行 `.class` 时 JVM 直接执行字节码，无需重新编译回 `.java`。',
              '**多类文件产物**：一个 `.java` 源文件若写了 2 个类（如 `public class A` + `class B`），`javac A.java` 会生成 `A.class` 与 `B.class` 两份字节码。',
              '**`main` 入口与 `-cp` 分隔符**：入口必须为 `public static void main(String[] args)`；命令行 `args[0]` 是类名后的**第一个实参**（不含类名）；`-cp` 类路径在 Windows 用分号 `;`，Linux/macOS 用冒号 `:`。'
            ]
          },
          {
            heading: '3. Java 三大平台 & 对比 C/C++',
            points: [
              '**三大平台**：`Java SE`（标准版/核心类库）、`Java EE`（企业级分布式应用）、`Java ME`（嵌入式/移动设备）。',
              '**对比 C/C++ 必背 5 点**：① 无显式指针操作，带自动垃圾回收（GC）；② 基本类型位宽跨平台固定（`int` 恒为 32 位）；③ 无 `goto`、无头文件（改用 `package`/`import`）、无 `struct`/`union` 与编译预处理；④ 不支持类的多重继承（改用 `interface` 多实现）；⑤ 强类型布尔值（`boolean` 不能用 0/1 代替）。'
            ]
          }
        ]
      },
      {
        id: 'U2',
        unit: '第二知识单元（第 2 讲）',
        weight: '预计 25～30 分（选择 + 填空 7 空 + 阅读 1 + 设计 15 分）',
        title: '语言基础、运算陷阱、流程控制与数组',
        sections: [
          {
            heading: '1. 源文件主类规则 & 合法标识符',
            points: [
              '**主类四铁律**：① 一个 `.java` 最多只能有 1 个 `public` 类；② 若有 `public class Foo`，文件名必须严格为 `Foo.java`（区分大小写）；③ 若无 `public` 类，文件名可任意命名；④ 含 `main` 的类不一定是唯一主类，实际入口由 `java 类名` 决定。',
              '**标识符规则**：仅允许字母、数字、下划线 `_`、`$`；**不能以数字开头**；不能含空格、`-`、`#`、`.`；不能使用 Java 关键字（如 `class`/`int`/`public`）；严格区分大小写。'
            ]
          },
          {
            heading: '2. 八种基本类型、字面量与类型转换',
            points: [
              '**8 种基本类型**（`String` 不是基本类型！）：整型 `byte`(1B)/`short`(2B)/`int`(4B)/`long`(8B)、浮点 `float`(4B 单精度)/`double`(8B 双精度)、字符 `char`(2B Unicode)、布尔 `boolean`(`true`/`false`)。',
              '**字面量坑**：整数字面量默认 `int`（超范围加 `L`）；小数字面量默认 `double`（赋给 `float` 必须写 `3.14f` 或强转，否则编译报错！）。',
              '**转换规则**：低精度 → 高精度自动转换；高精度 → 低精度必须强转（如 `(byte) x`）。注意 `byte`/`short`/`char` 做 `+` 运算会自动提升为 `int`，因此 `b = b + 1` 编译报错，而 `b += 1` 隐含强转可编译！'
            ]
          },
          {
            heading: '3. 算术、字符串 `+`、自增 `n=n++`、短路与移位',
            points: [
              '**整除与负数 `%`**：两 `int` 相除向零截断（`7/2=3`，`-7/3=-2`）；取余 `%` 符号**始终随被除数**（`-7%3=-1`，`-13%5=-3`）。',
              '**`+` 左结合陷阱**：`"===" + 100 + 200` 得 `"===100200"`，而 `100 + 200 + "==="` 先算加法再拼接得 `"300==="`。',
              '**`n = n++` 终极拆解**：① 取出 `n` 的旧值暂存作为右侧表达式结果；② 将 `n` 自增 `+1`；③ 执行 `=` 赋值把暂存的旧值覆盖写回 `n` → **最终 `n` 值不变！**（独立语句 `n++;` 才会真正加 1）。',
              '**短路与位运算**：`&&`/`||` 短路（左侧已定结果时右侧不执行）；`&`/`|` 两侧必执行；`>>` 算术右移高位补符号位，`>>>` 无符号右移高位恒补 `0`。'
            ]
          },
          {
            heading: '4. 流程控制与数组',
            points: [
              '**三大结构**：顺序、选择、循环。`switch` 缺 `break` 会向下贯穿；`do-while` 无论条件真假**至少执行 1 次**；`continue` 跳过本轮剩余语句，但 `for` 循环的更新表达式（如 `i++`）**仍会执行**；`break` 立即跳出整个当前循环。',
              '**数组规则**：创建后**定长**、下标从 `0` 到 `length - 1`、所有元素声明类型一致、`int[]` 默认值 `0`、对象数组默认值 `null`。增强 `for (int v : a)` 修改 `v` 不会改原数组。二维数组 `a.length` 是行数，`a[i].length` 是第 `i` 行的列数（各行长度可不同）。'
            ]
          }
        ]
      },
      {
        id: 'U3',
        unit: '第三知识单元（第 3～6 讲）',
        weight: '预计 35～45 分（全卷第一大头：选择 + 填空 + 简答 2 + 阅读 2 + 设计 25 分）',
        title: '封装、修饰符、继承、多态、构造链与接口',
        sections: [
          {
            heading: '1. 封装不变量与构造方法 5 条铁律（第 3 讲）',
            points: [
              '**封装守门范式**：字段声明为 `private`；把合法性校验同时放入**构造方法**和**受控修改方法（setter）**，且务必**先判断、后赋值**，非法时 `throw new IllegalArgumentException(...)` 保持原合法状态不被污染。',
              '**构造方法 5 铁律**：① 与类名完全一致；② **绝对不写返回类型（连 `void` 也不写！）**，写了 `void` 就变成普通方法；③ `new` 时自动调用，不可用 `obj.ClassName()` 调；④ 未定义任何构造时系统补空无参构造，一旦自定义任意构造，默认无参构造**消失**；⑤ 构造内可用 `this(...)` 调本类重载构造，但须独占第一行。'
            ]
          },
          {
            heading: '2. 修饰符矩阵与 4 级访问控制（第 4 讲）',
            points: [
              '**核心修饰符**：`abstract` 类不能 `new`；`final` 类不能被继承、`final` 方法不能被重写、`final` 基本变量不可再赋值、`final` 引用不可改指向（但对象内部非 `final` 字段仍可改）；`static` 成员归类共享，`static {}` 类加载时只跑一次，`static` 方法中不能直接访问非 `static` 成员或 `this`/`super`。',
              '**非法组合红牌榜**：`abstract` 绝不能与 `final`、`private`、`static`、`native` 同用；含 `abstract` 方法的类必须声明为 `abstract class`。',
              '**权限从宽到严**：`public`（全部类）> `protected`（同包 + 任意包子类）> 默认无修饰（仅同包）> `private`（仅本类）。注意：**非 `public` 默认类在包外完全不可见**，即使内部方法写了 `public` 也无法跨包访问！'
            ]
          },
          {
            heading: '3. 继承、`this`/`super` 与多态两步判定（第 5～6 讲）',
            points: [
              '**继承与隐藏**：Java 类仅支持单继承（`extends`），默认根类为 `Object`；子类继承所有非 `private` 成员（不继承构造方法）；同名字段发生隐藏，用 `super.field` 访问父类字段，用 `super.method()` 复用被重写的父类方法。',
              '**多态两步黄金法则**（必考！）：面对 `Animal ref = new Dog(); ref.speak();`：① **编译期看左边（声明类型 `Animal`）**——检查 `Animal` 中是否存在匹配的签名，没有就直接编译失败（如父类无 `bark(2)`）；② **运行期看右边（对象实际类型 `Dog`）**——动态绑定执行实际类型重写后的实现。',
              '**向下转型安全规范**：把父类引用强转子类前务必 `if (p instanceof Dog)`，否则实际类型不兼容会抛 `ClassCastException`（`null instanceof T` 恒为 `false`）。',
              '**初始化顺序与构造链**：对象创建三步曲 = ① 分配内存赋默认值（数值 `0` / 布尔 `false` / 引用 `null`，注意局部变量无默认值！）→ ② 声明处显式初始化 → ③ 执行构造方法。子类构造首行默认隐式插 `super()`；若父类没有无参构造，子类构造首行**必须显式写 `super(...)`**！'
            ]
          },
          {
            heading: '4. 接口、抽象类与包（第 6 讲）',
            points: [
              '**接口规范**：`interface` 字段隐式为 `public static final`，方法隐式为 `public abstract`；类单 `extends` 多 `implements`（先写 `extends` 后写 `implements`）；非抽象类实现接口方法时**必须显式写 `public`**，否则因缩小权限编译报错！',
              '**`package` 与 `import`**：`package` 若存在必为源文件第 1 条语句且至多 1 条；`import` 位于 `package` 之后、所有类定义之前；`java.lang.*`（含 `String`/`System`/`Math`/`Object`）自动隐式导入，但 `java.util.Vector` 必须显式 `import`。'
            ]
          }
        ]
      },
      {
        id: 'U4',
        unit: '第四知识单元（第 7～8 讲）',
        weight: '预计 10～15 分（选择 + 填空 + 25分题 Vector 遍历）',
        title: '基础类库（Object/String/Vector）与排序查找算法',
        sections: [
          {
            heading: '1. Object、包装类与 Math 细节',
            points: [
              '**`Object`**：根类，`equals()` 默认比较引用地址（`this == obj`），`String` 等类重写了它改为比较内容。',
              '**包装类**：`int → Integer`、`char → Character`；`Integer.parseInt("123")` 返回基本类型 `int`（格式非法抛 `NumberFormatException`），`Integer.valueOf(123)` 返回 `Integer` 对象。',
              '**`Math` 负数坑**：`Math.ceil(-1.1) == -1.0`，`Math.floor(-1.9) == -2.0`，**`Math.round(-0.5) == 0`**（等价于 `floor(x + 0.5)`！）。'
            ]
          },
          {
            heading: '2. String 与 Vector 高频 API',
            points: [
              '**`String` 必背方法**：`s.length()`（带括号！）、`s.charAt(i)`（从 0 起返回 `char`）、`s.substring(begin, end)`（**左闭右开 `[begin, end)`**，长度为 `end - begin`）、`s.isEmpty()`（`""` 为 `true`，`" "` 为 `false`）、`s.equals(t)`。对 `null` 调任何方法抛 `NullPointerException`，判空务必先写 `s != null && !s.isEmpty()`。',
              '**`Vector<E>` 必背陷阱**：动态长度、仅存对象引用、用 `size()` 取个数、`add(e)` 添加、`get(i)` 取元素、`set(i, v)` 替换并**返回旧值**；**`remove(int index)` 按下标删且后续元素自动前移**！若泛型为 `Integer`，`v.remove(3)` 删的是**下标 3**，`v.remove(Integer.valueOf(3))` 才删**元素值 3**。'
            ]
          },
          {
            heading: '3. 递归、三大排序与二分查找（第 8 讲）',
            points: [
              '**递归**：必须有终止条件（基线条件）且向基线收敛，否则 `StackOverflowError`（如 Fibonacci：`F(0)=0, F(1)=1, F(6)=8`）。',
              '**三大排序特征**：冒泡排序相邻交换把最大值沉底（某趟交换 0 次可提前 `break`，有序数组只跑 1 趟）；选择排序每趟选最小值下标 `minIndex` 后交换 1 次；插入排序对已有序数组移动 `0` 次。',
              '**二分查找三要素**：前提**数组有序**；循环条件 **`while (low <= high)`**（必须带等号！）；缩界用 `low = mid + 1` 与 `high = mid - 1`；未找到返回 `-1`。'
            ]
          }
        ]
      },
      {
        id: 'U5',
        unit: '第五知识单元（第 9～12 讲）',
        weight: '预计 15～20 分（选择 + 简答 3 + 阅读 3 + 综合速记）',
        title: '异常处理、多线程、I/O 流、TCP/UDP 网络与 JDBC',
        sections: [
          {
            heading: '1. 异常处理与多线程（第 9 讲）',
            points: [
              '**`throw` vs `throws`**：`throw` 在方法体中抛出具体异常对象；`throws` 在方法声明头列出可能抛出的异常类型。直接继承 `Exception`（非 `RuntimeException`）为受检异常，必须 `try-catch` 或 `throws`。',
              '**控制流精析**：`try` 抛异常后跳过 `try` 剩余语句进入首个匹配 `catch`；**`finally` 无论是否异常都会执行**；`try-catch` 在 `for` 循环**外侧**时异常直接中断循环，在 `for` 循环**内侧**时捕获后继续执行下一轮！',
              '**常见运行时异常**：`ArithmeticException`（除零）、`NullPointerException`（空指针）、`ArrayIndexOutOfBoundsException`（数组越界）、`ClassCastException`（强转失败）、`NumberFormatException`（数字格式错）、`IllegalArgumentException`（参数非法）。',
              '**多线程**：继承 `Thread` 或实现 `Runnable` 再 `new Thread(r)`；**必须调 `start()` 启动新线程**，直接调 `run()` 只是当前线程普通调用；共享数据用 `synchronized` 同步；`Thread.sleep()` 需处理受检异常 `InterruptedException`。'
            ]
          },
          {
            heading: '2. I/O 流体系与自动关闭（第 10 讲）',
            points: [
              '**四大抽象基类**：字节流 `InputStream`/`OutputStream`（读写原始字节，适合图片/二进制，EOF 返 `-1`）；字符流 `Reader`/`Writer`（按字符编码读写，适合纯文本）。',
              '**四大文件流 + 缓冲/转换流**：`FileInputStream`/`FileOutputStream`、`FileReader`/`FileWriter`（结点流）；`BufferedReader`/`BufferedWriter`（过滤流）；`InputStreamReader`/`OutputStreamWriter`（字节↔字符转换桥梁）。',
              '**`readLine()` 必考双语义**：读到空行返回空字符串 **`""`**（循环继续），到达文件末尾（EOF）才返回 **`null`**（循环终止）。',
              '**关闭与原因（真题简答 3！）**：写完必须 `flush()` + `close()` 或用 `try-with-resources` 自动关闭——① 确保缓冲区数据全部写入磁盘防丢失；② 释放操作系统文件句柄防资源泄漏。'
            ]
          },
          {
            heading: '3. TCP/UDP 网络与 JDBC 数据库（第 11～12 讲）',
            points: [
              '**网络编程**：URL 五要素 = 协议 + 主机 + 端口 + 路径 + 查询；`127.0.0.1`/`localhost` 为本机回环；TCP 用 `ServerSocket` 监听并阻塞调 `accept()` 返回已连接 **`Socket`**（回复必须用这个 `Socket` 而非 `ServerSocket`！）；客户端发行文本给服务端 `readLine()` 必须加 `"\\n"` 并 `flush()`；UDP 无连接用 `DatagramSocket`。',
              '**JDBC 查询三步曲**：① `DriverManager.getConnection(url, user, pwd)` → `Connection`；② `conn.createStatement()` → `Statement`；③ `stmt.executeQuery(sql)` → `ResultSet`。',
              '**`ResultSet` 游标铁律**：刚返回时游标位于**第一行之前**！直接 `getString` 会抛 `SQLException`，必须先 `while (rs.next())` 返回 `true` 再读列；若查询无匹配行，首次 `rs.next()` 返 `false`，循环执行 0 次。三对象均放入 `try-with-resources` 自动关闭。'
            ]
          }
        ]
      }
    ],

    comparisons: [
      {
        title: '① 方法重载（Overload）vs 方法重写（Override）',
        headers: ['对比维度', '方法重载（Overload）', '方法重写（Override）'],
        rows: [
          ['发生范围', '同一个类中（或子类新增不同参方法）', '父子类继承 / 类实现接口之间'],
          ['方法名与参数', '方法名相同，参数列表必须不同（个数/类型/顺序）', '方法名相同，参数列表必须完全相同'],
          ['返回类型', '可同可不同（仅改返回类型不算重载！）', '相同或协变子类型'],
          ['访问权限', '无限制', '子类权限不能比父类更严格（接口实现必写 public）'],
          ['绑定阶段', '编译期静态绑定', '运行期动态绑定（多态核心）']
        ]
      },
      {
        title: '② 抽象类（abstract class）vs 接口（interface）',
        headers: ['对比维度', '抽象类（abstract class）', '接口（interface）'],
        rows: [
          ['直接实例化', '不能直接 new', '不能直接 new'],
          ['构造方法', '可以有（供子类 super(...) 调用）', '没有构造方法'],
          ['字段特点', '可以是任意权限的普通字段（如 private int hours）', '默认 public static final 常量'],
          ['方法特点', '可有抽象方法，也可有完整普通方法', '传统抽象方法默认 public abstract'],
          ['继承/实现关系', '类用 extends 单继承', '类用 implements 多实现；接口间可多 extends']
        ]
      },
      {
        title: '③ 数组 vs Vector vs String（长度、下标与修改）',
        headers: ['对比维度', '数组（int[] / T[]）', '向量（Vector<E>）', '字符串（String）'],
        rows: [
          ['长度获取', '属性 `a.length`（无括号）', '方法 `v.size()`', '方法 `s.length()`'],
          ['长度可变性', '创建后定长', '动态自动扩容缩容', '内容不可变（Immutable）'],
          ['元素类型', '基本类型 & 引用类型均可', '只能存对象引用（基本类型用包装类）', 'char 字符序列'],
          ['按索引取值', '`a[i]`（0 起）', '`v.get(i)`（0 起）', '`s.charAt(i)`（0 起）'],
          ['高频陷阱', '二维 `a.length` 是行数，`a[i].length` 是列数', '`remove(0)` 删除后后续元素自动前移', '`substring(i, j)` 左闭右开；`" ".isEmpty()` 为 false']
        ]
      },
      {
        title: '④ 字符流 vs 字节流 & `readLine()` 边界',
        headers: ['对比维度', '字节流（InputStream / OutputStream）', '字符流（Reader / Writer）'],
        rows: [
          ['处理单位', '原始字节（byte），不涉及编码转换', '字符（char），自动处理字符编码'],
          ['适用场景', '图片、音频、视频、任意二进制文件', '纯文本文件（.txt / .csv / 代码）'],
          ['典型文件类', '`FileInputStream` / `FileOutputStream`', '`FileReader` / `FileWriter` + `BufferedReader`'],
          ['结束标志', '`read()` 返回 `-1`', '`read()` 返 `-1`；`readLine()` 空行返 `""`，EOF 返 `null`']
        ]
      },
      {
        title: '⑤ 关键运算符 & 关键字易混对决',
        headers: ['易混组合', '左侧含义与行为', '右侧含义与行为'],
        rows: [
          ['`&&` vs `&`', '简洁与（短路）：左假则右侧跳过', '非简洁与：两侧必定全部计算'],
          ['`>>` vs `>>>`', '算术右移：负数高位补 1', '无符号右移：高位一律补 0'],
          ['`==` vs `equals()`', '基本类型比值；引用类型比内存地址', 'Object 默认比地址；String 重写为比内容'],
          ['`throw` vs `throws`', '方法体语句：抛出具体异常对象', '方法头声明：列出可能抛出的异常类'],
          ['`Thread.start()` vs `run()`', '真正创建并启动新线程异步调度', '仅在当前线程同步执行普通方法'],
          ['`ServerSocket` vs `Socket`', '服务端监听端口，`accept()` 返回 Socket', '已建立的双向连接，用于收发数据流']
        ]
      }
    ],

    examPlaybooks: [
      {
        badge: '选择 + 填空 · 30 分',
        title: '稳拿 27～30 分：审题三看原则',
        tips: [
          '一看类型与范围：`7 / 2 = 3`、`float f = 3.14;` 编译错、`String` 不是基本类型。',
          '二看左闭右开与下标：`substring(0, 2)` 取 2 个字符、`Vector.remove(0)` 后续前移、`a[1]` 改第 2 个元素。',
          '三看修饰符与权限：`abstract` 不搭 `private/final/static`、接口实现必写 `public`、`ResultSet` 先 `next()` 再读列。'
        ]
      },
      {
        badge: '简答题 · 15 分',
        title: '稳拿 12～15 分：四段万能踩分法',
        tips: [
          '每题务必分 1、2、3、4 条书写：**① 定义/概念 → ② 规则/区别 → ③ 简洁例子/类名 → ④ 作用/原因**。',
          '必背 4 套原题级模板：① **方法重写**（同签名/权限不缩/Animal-Dog/运行期多态）；② **字符流 vs 字节流**（编码文本 vs 原始字节/FileWriter/flush+close 防丢数据与句柄泄漏）；③ **JDK/JRE/JVM**（包含关系 + javac/java + JVM 跨平台）；④ **构造方法 vs 普通方法**（同名无返回/new 自动调/初始化/默认构造消失规则）。'
        ]
      },
      {
        badge: '程序阅读 · 15 分',
        title: '稳拿 13～15 分：手画变量状态表',
        tips: [
          '绝不靠心算！在草稿纸上列出「轮次 | 当前元素 | 条件真假 | total/输出」四列表格。',
          '三套固定题型：① 循环筛选 + `>` 改 `>=`（或去 `break`）改写题，重算每个临界元素；② 父类引用指向子类，答清“声明类型、实际类型、执行哪个类的方法”；③ `try-catch-finally` 除零异常，明确指出引发异常的表达式（如 `x / y`）、异常类名与后续继续输出。'
        ]
      },
      {
        badge: '程序设计 · 40 分',
        title: '保底 20～28 分、冲刺 35+ 分：骨架抢分法',
        tips: [
          '15 分数组题：一字不差抄对方法签名（+3）→ `int sum = 0;`（+2）→ `for (int v : values)` + 准确边界 `if (v > 0)`（+7）→ `return sum;`（+3）。',
          '25 分压轴题：先搭四大骨架——`interface`（+4）→ `abstract class ... implements ...` 含 `private` 字段、构造校验与 getter（+6）→ 两子类 `extends` + `super(...)` + `public` 重写（+8）→ `main` 用 `Vector<父类>` 多态遍历求和（+7）。写完马上用下方代码运行器跑通全部测试！'
        ]
      }
    ]
  };
})();
