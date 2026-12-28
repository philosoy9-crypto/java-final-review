# Java 程序设计 · 3 天期末冲刺复习计划

> **适配课程**：《Java程序设计》（主讲：李欣，教材：《Java语言与面向对象程序设计（第2版）》）
> **覆盖范围**：第 1 讲 ～ 第 12 讲 + 期末复习课件 `review-a`（共 13 份课件）
> **配套工具与资料**：
> - 在线/离线交互式刷题程序：`index.html`（共 14 章、166 题，含 `🔥 往年真题演练`、`🗺 考点溯源与热力图` 及严格按北工大 100 分结构组卷的 `🏆 100 分全真模拟卷`）
> - 往年真题闭卷原题版：`往年真题原题版（无解析·第3-8页）.docx`
> - 往年真题提取与参考解析：`往年真题提取与参考解析（第3-8页）.pdf` / `.docx`
> - 逐题考点溯源与核心复习提纲：`Java期末真题考点溯源与核心复习提纲.docx`

---

## 一、期末考情与复习总策略（对齐 `review-a`）

结合课程大纲（期末卷面占 70%）及期末复习课件 [`review-a`](https://www.memopixel.com/course/java/slides/review-a)，卷面主要聚焦三类题型：

| 题型 | 考查重点 | 答题方法 |
| :--- | :--- | :--- |
| **基础概念与语法题** | JDK/JRE/JVM、标识符与主类命名、整除取余、自增赋值、`do-while`/`break`/`continue`、数组与字符串、修饰符与访问控制、重载重写、接口抽象类、`Vector`、异常、I/O 流、线程、TCP、JDBC | 先确认类型、运算规则与下标，再判断结果；警惕合法但反直觉的语法陷阱（如 `n = n++`、短路与非短路）。 |
| **代码阅读与跟踪题** | 声明类型 vs 实际类型、`try-catch-finally` 在循环中的执行顺序、`for` + `continue`/`break` 累加与变式、排序/查找过程跟踪 | 用纸笔列表格分别记录**变量值**、**走过的分支/异常跳转**和**每行实际输出**，切忌心算跳步。 |
| **程序设计与综合题** | 按条件计数方法（边界 `<=`）、封装不变量拦截非法赋值（`private` + 构造与 setter 校验）、`interface` + `abstract class` + 子类重写 + `Vector<父类>` 多态遍历求和 | 先写出**类继承/实现关系与方法签名**，再补全字段与逻辑，最后用边界输入（空、等于上限、负值等）代入验算。 |

### 三天整体节奏分配

- **Day 1（第 1～4 讲）**：扫清环境与语言基础雷区，夯实类、构造方法、修饰符与访问控制（占基础题大头）。
- **Day 2（第 5～8 讲）**：拿下整门课核心大头——继承、重写/重载、多态与接口，攻克 `Vector`、`String`、递归、三大排序与二分查找。
- **Day 3（第 9～12 讲 + `review-a`）**：速通高级编程四大高频考点（异常、I/O、TCP、JDBC），按 `review-a` 逐题演练代码阅读与综合设计，完成限时模拟卷与错题清零。

---

## 二、Day 1：基础语法与面向对象筑基（L01 ～ L04）

> **今日目标**：拿下所有基础语法送分题，彻底消除整除/取余/自增/短路/修饰符组合等高频扣分点。
> **同步刷题范围**：交互程序 `Day 1`（`L01`、`L02`、`L03`、`L04`，共 40 题，目标正确率 ≥ 85%）。

### 上午（约 2.5 小时）：L01 基本知识概述 + L02 Java 语言基础（上）

1. **L01 第一知识单元：基本知识概述** — [打开课件](https://www.memopixel.com/course/java/slides/lesson01)
   - **必背概念**：
     - 概念层次：`JDK → JRE → JVM`。JDK 含编译器 `javac` 等开发工具与运行环境；JRE 是运行环境（JVM + 核心类库）；JVM 负责执行 `.class` 字节码实现平台无关性。
     - 编译运行流程：`javac Hello.java` 生成 `.class` 字节码，再用 `java Hello`（不带 `.class`）启动；一个 `.java` 中定义多个类会生成多个 `.class`。
     - Java 三大平台（SE / EE / ME）与五大特点（平台无关、面向对象、安全稳定、支持多线程、自动垃圾回收），对比 C/C++（无指针、无 `goto`、无多继承改用接口、基本类型长度固定）。
   - **同步刷题**：完成交互程序 **`L01`** 全部 8 题。

2. **L02 第二知识单元：Java 语言基础（上：主类、类型、标识符、运算符）** — [打开课件](https://www.memopixel.com/course/java/slides/lesson02)
   - **必背概念与高频雷区**：
     - **主类规则**：每个 `.java` 最多一个 `public` 类，且类名与文件名（含大小写）必须完全一致；可没有 `public` 类；程序入口是含 `public static void main(String[] args)` 的主类，多类含 `main` 时由 `java 类名` 决定入口。
     - **标识符**：字母、数字、`_`、`$` 组成，**数字不能开头**，不能含空格、`-`、`#`，区分大小写，不能用关键字。
     - **8 种基本类型**：`byte/short/int/long/float/double/char/boolean`；小数默认 `double`，`float` 需加 `f/F`；`boolean` 只能取 `true/false`，不能用 0/1 当条件；高精度赋给低精度必须强制类型转换。
     - **赋值与字符串拼接**：对象赋值是**赋引用**而非拷贝内容；`+` 从左到右计算，`"===" + 100 + 200` 得 `"===100200"`，而 `100 + 200 + "==="` 得 `"300==="`。
     - **整除、取余与自增（必考）**：
       - `int` 相除向零截断，余数符号同被除数（`-7 / 3 == -2`，`-7 % 3 == -1`，`7 % -3 == 1`）。
       - `++x` 先自增再取值，`x++` 先取旧值再自增；**特别警惕 `n = n++`**（先取出旧值，再自增，最后赋值把旧值写回，结果不变）。
     - **短路逻辑与位运算**：`&&`/`||` 短路（左侧定结果时右侧不执行），`&`/`|` 非短路（两侧必执行）；`>>` 算术右移补符号位，`>>>` 无符号右移高位补 0。

### 下午（约 2.5 小时）：L02（下：流程控制与数组）+ L03 类、对象与封装

3. **L02 第二知识单元：Java 语言基础（下：流程控制与数组）** — [打开课件](https://www.memopixel.com/course/java/slides/lesson02)
   - **必背概念与高频雷区**：
     - 三大结构：顺序、选择（`if-else`、`switch` 贯穿注意 `break`）、循环（`while`、`do-while` **至少执行一次**、`for`）。
     - 跳转语句：`continue` 跳过本轮剩余语句（`for` 仍执行更新表达式）；`break` 退出当前循环。
     - 数组：下标 `0` 到 `length - 1`，创建后长度固定，`new int[n]` 默认填 `0`；二维数组 `a.length` 是行数，`a[i].length` 是第 `i` 行列数。
   - **同步刷题**：完成交互程序 **`L02`** 全部 14 题。

4. **L03 第三知识单元：类、对象与封装** — [打开课件](https://www.memopixel.com/course/java/slides/lesson03)
   - **必背概念**：
     - 抽象（过程抽象、数据抽象）与封装（将字段设为 `private`，把不变量检查放进构造方法与受控 setter 中，拒绝非法值时不破坏原状态）。
     - 构造方法规则：与类名完全相同、**无返回类型也不写 `void`**（写了返回类型就是普通方法）、创建对象时由 `new` 自动调用；若未定义任何构造，系统提供默认无参构造；一旦自定义了有参构造，默认无参构造不再自动生成。
   - **同步刷题**：完成交互程序 **`L03`** 全部 8 题。

### 晚上（约 1.5 小时）：L04 修饰符与访问控制 + Day 1 错题复盘

5. **L04 第三知识单元：修饰符与访问控制** — [打开课件](https://www.memopixel.com/course/java/slides/lesson04)
   - **必背矩阵与雷区**：
     - 类修饰符：`abstract` 类不能直接 `new`；`final` 类不能被继承。
     - 域与方法修饰符：`static` 属于类由所有实例共享（静态块 `static {}` 在类加载时执行；`static` 方法不能直接访问非 `static` 成员）；`final` 变量不能二次赋值、方法不能重写；`volatile` 易失域；`synchronized` 同步方法；`native` 本地方法无方法体。
     - **非法修饰符组合（高频考点）**：`abstract` 不能与 `final`、`private`、`static`、`native` 同时使用；普通非抽象类中不能包含 `abstract` 方法。
     - 访问控制权限：
       - `public`：所有类可访问（前提是所在类也为 `public`，否则包外不可访问）
       - `protected`：同包类 + 不同包子类
       - 默认（无修饰）：仅同包类
       - `private`：仅本类内部
   - **同步刷题**：完成交互程序 **`L04`** 全部 10 题，并在**错题本**中清空 Day 1 错题。

---

## 三、Day 2：面向对象进阶与工具类算法（L05 ～ L08）

> **今日目标**：彻底掌握多态两步判定法、继承构造链、接口/抽象类区别、`Vector` 与 `String` 易错点，以及排序和二分查找代码。
> **同步刷题范围**：交互程序 `Day 2`（`L05`、`L06`、`L07`、`L08`，共 41 题，目标正确率 ≥ 85%）。

### 上午（约 3 小时）：L05 继承与 `this`/`super` + L06 多态、接口与包（核心大头）

1. **L05 第三知识单元：继承、`this` 与 `super`** — [打开课件](https://www.memopixel.com/course/java/slides/lesson05)
   - **必背概念**：
     - 子类通过 `extends` 单继承父类的非私有成员；同名字段会隐藏父类字段，同名同参方法覆盖父类方法。
     - `this` 指向当前对象（区分同名形参如 `this.title = title`，或在构造首行 `this(...)` 调用重载构造）；`super` 访问父类成员或被覆盖方法（如 `super.getInfo()`）及在构造首行 `super(...)` 调用父类构造。
   - **同步刷题**：完成交互程序 **`L05`** 全部 7 题。

2. **L06 第三知识单元：多态、构造链、初始化顺序、接口与包** — [打开课件](https://www.memopixel.com/course/java/slides/lesson06)
   - **核心必考模型（务必滚瓜烂熟）**：
     - **重载（Overload）vs 重写（Override）**：
       - 重载：同类同名，**参数列表必须不同**（个数/类型/顺序）；仅改返回类型或形参名不算重载；编译时静态绑定。
       - 重写：父子类之间同名同参，子类访问权限不能缩小；运行时动态绑定。
     - **多态调用两步判定法（`review-a` 必考）**：
       - 面对 `Parent ref = new Child();`：
       - **第一步（编译期看声明类型 `Parent`）**：检查 `Parent` 中是否存在可调用的方法签名，没有则直接**编译报错**（如 `Screen display = new TouchScreen(); display.mode(2);` 编译失败）。
       - **第二步（运行期看实际类型 `Child`）**：执行 `Child` 重写后的实现（`display.mode()` 返回 `"touch"`）。
     - **向下转型与 `instanceof`**：访问子类特有成员前先 `if (p instanceof Chinese)` 再强转，否则实际类型不匹配时运行期抛 `ClassCastException`。
     - **构造方法链与对象初始化顺序**：
       - 子类构造未显式写 `super(...)` 时编译器自动插 `super()`；若父类无无参构造，子类必须显式调用 `super(...)`。
       - 对象初始化顺序：分配内存赋默认值（数值 0、`boolean` 为 `false`、引用 `null`）→ 成员显式初始化 → 构造方法体；**局部变量无默认值，使用前必须显式赋值**。
     - **接口 `interface` vs 抽象类 `abstract class`**：
       - 接口含 `public static final` 常量与 `public abstract` 方法，支持类多实现（`implements A, B`）和接口多继承，不能直接 `new`；非抽象类实现接口方法必须显式写 `public`。
       - 抽象类单继承，可有普通字段、普通方法和构造方法，不能直接实例化。
     - **包 `package` 与 `import`**：`package` 必须是源文件第一条语句且最多一条；`import` 位于 `package` 之后、所有类定义之前。
   - **同步刷题**：完成交互程序 **`L06`** 全部 14 题。

### 下午（约 2.5 小时）：L07 基础类库、Vector 与 String + L08 递归与排序查找

3. **L07 第四知识单元：基础类库、`Vector` 与 `String`** — [打开课件](https://www.memopixel.com/course/java/slides/lesson07)
   - **必背概念与雷区**：
     - `Object` 是所有类的根类：`equals()` 默认比引用地址，`toString()` 默认返回 `类名@哈希`，`getClass()` 返回运行时类对象，`clone()` 需实现 `Cloneable`。
     - 包装类：`Integer.parseInt("123")` 返回基本类型 `int`，`Integer.valueOf("123")` 返回包装对象；熟悉 `Integer.MAX_VALUE`/`MIN_VALUE`/`BYTES`/`SIZE`。
     - `Math` 类：`Math.PI`/`Math.E`、`Math.round()`（注意 `Math.round(-0.5) == 0`）、`Math.IEEEremainder` 与 `%` 的差异。
     - **`Vector` 向量类（高频）**：
       - 对比数组：数组长度固定、可存基本类型、用 `.length` 属性；`Vector` 长度可变、只存引用类型对象、用 `.size()` 方法。
       - **`remove(int index)` 按下标删除，后续元素整体前移**（易错点！）；若要按元素值删除整数需传包装对象 `remove(Integer.valueOf(3))`；`set(index, val)` 返回被替换的旧元素。
       - 重点用法：`Vector<父类>` 存储不同子类对象，循环调用共同重写方法实现多态汇总。
     - **`String` 字符串（高频）**：
       - `length()` 返回字符数（中文每个汉字计 1）、`charAt(index)` 从 0 开始返回 `char`。
       - `isEmpty()` 判断 `length() == 0`：`"".isEmpty()` 为 `true`，`" ".isEmpty()` 为 `false`；对 `null` 调用任何实例方法会抛 `NullPointerException`，须先判 `s != null`。
       - `substring(begin, end)` 左闭右开；`startsWith()` / `endsWith()`。
   - **同步刷题**：完成交互程序 **`L07`** 全部 11 题。

4. **L08 第四知识单元：递归、排序、查找与数据结构** — [打开课件](https://www.memopixel.com/course/java/slides/lesson08)
   - **必背代码模板**：
     - 递归要素：终止条件 + 递推调用（如斐波那契 `F(0)=0, F(1)=1, F(n)=F(n-1)+F(n-2)`）。
     - 三大排序特征：
       - **冒泡排序**：相邻比较交换，每趟把最大值沉到末尾（内层 `j < len - i - 1`），某趟交换数为 0 可提前 `break`。
       - **选择排序**：每趟在未排区间找最小值下标 `minIndex`，一趟结束只与 `array[i]` 交换一次。
       - **插入排序**：将 `current = array[i]` 插入前面已排好序区间的合适位置，已基本有序时移动次数为 0。
     - **二分查找（对分查找）**：前提是数组**有序**；循环条件 `low <= high`，`mid = (low + high) / 2`，`array[mid] < key` 时 `low = mid + 1`，`array[mid] > key` 时 `high = mid - 1`，未找到返回 `-1`（迭代版与递归版均需看懂）。
     - 了解链表、队列（FIFO）、堆栈（LIFO）、二叉树基本概念。
   - **同步刷题**：完成交互程序 **`L08`** 全部 9 题。

### 晚上（约 1 小时）：Day 2 手写代码检验与错题清零

- 在纸上或编辑器中不看答案手写两段核心代码并核对：
  1. 含接口、抽象类、两子类的多态与 `Vector<父类>` 遍历求和（如 `DeviceDemo`）。
  2. 迭代版二分查找 `binarySearch(int[] a, int key)`。
- 复盘并消灭 Day 2 错题本中的所有错题。

---

## 四、Day 3：高级编程冲刺与期末全真模拟（L09 ～ L12 + REV）

> **今日目标**：掌握高级编程四大模块的所有高频概念与 API，逐题通关 `review-a` 全部考型，完成限时全真模拟并查漏补缺。
> **同步刷题范围**：交互程序 `Day 3`（`L09`、`L10`、`L11`、`L12`、`REV`，共 49 题 + 模拟卷）。

### 上午（约 2.5 小时）：L09 异常与多线程 + L10 输入输出流

1. **L09 第五知识单元：异常处理与多线程** — [打开课件](https://www.memopixel.com/course/java/slides/lesson09)
   - **必背概念与阅读题套路**：
     - 三类错误：语法错误（编译期）、运行错误（运行期异常）、逻辑错误（结果不对）。
     - 常见系统异常：`ArithmeticException`、`NullPointerException`、`ArrayIndexOutOfBoundsException`、`NumberFormatException`、`FileNotFoundException`、`IOException`、`InterruptedException`、`UnknownHostException`。
     - **`throw` vs `throws`**：`throw` 在方法体内抛出一个具体异常对象；`throws` 在方法头声明可能抛出的异常类型。受检异常（如继承 `Exception` 的自定义异常）必须 `try-catch` 捕获或 `throws` 声明。
     - **`try-catch-finally` 执行规律**：异常发生后立即跳至首个匹配（同类或父类）的 `catch`，`try` 中后续语句不执行；无论是否异常，`finally` 都会执行；若在循环体内捕获处理了异常，循环将继续执行下一轮！
     - **多线程**：继承 `Thread` 或实现 `Runnable`（传给 `new Thread(runnable)`）；**必须调用 `start()` 启动新线程**，直接调用 `run()` 只是在当前线程普通调用方法；多线程共享状态用 `synchronized` 保证互斥同步。
   - **同步刷题**：完成交互程序 **`L09`** 全部 11 题。

2. **L10 第五知识单元：输入输出流（I/O）** — [打开课件](https://www.memopixel.com/course/java/slides/lesson10)
   - **必背分类与高频考点**：
     - 四大抽象基类：字节流 `InputStream` / `OutputStream`；字符流 `Reader` / `Writer`（均不能直接 `new`）。
     - 常见实现类：
       - 字节文件流：`FileInputStream` / `FileOutputStream`（读写图片等原始字节，`read(buf)` 到末尾返回 `-1`）。
       - 字符文件流：`FileReader` / `FileWriter`（读写文本字符）。
       - 缓冲过滤流：`BufferedInputStream` / `BufferedOutputStream`、`BufferedReader` / `BufferedWriter`；桥接流：`InputStreamReader` / `OutputStreamWriter`。
     - **`BufferedReader.readLine()`（必考）**：读到**空行**返回空字符串 `""`；到达**文件末尾 EOF** 才返回 `null`。
     - **`try-with-resources`**：`try (资源声明) { ... }` 无论是正常结束还是抛异常退出，都会自动关闭实现了 `Closeable`/`AutoCloseable` 的资源。
   - **同步刷题**：完成交互程序 **`L10`** 全部 9 题。

### 下午（约 2.5 小时）：L11 网络编程 + L12 JDBC 数据库 + REV 期末压轴专项

3. **L11 第五知识单元：Java 网络编程** — [打开课件](https://www.memopixel.com/course/java/slides/lesson11)
   - **必背概念**：
     - 地址与协议：`127.0.0.1` / `localhost` 本机回环；URL 五要素（协议/主机/端口/路径/查询）；`InetAddress.getByName(host)` 解析主机名与 IP；**TCP** 面向连接提供可靠有序字节流（`ServerSocket`/`Socket`），**UDP** 无连接按数据报发送（`DatagramSocket`）。
     - **TCP 服务端与客户端核心 API（必考）**：
       - 服务器用 `ServerSocket` 监听端口，调用阻塞方法 `accept()` 返回一个已连接的 **`Socket`**，必须用这个返回的 `Socket`（而非 `ServerSocket`）获取 `getInputStream()` / `getOutputStream()` 与该客户端收发数据。
       - 客户端用 `new Socket(host, port)` 建立连接，发送文本时用 `OutputStreamWriter` + `BufferedWriter` 写入换行 `\n` 并调用 `flush()`。
   - **同步刷题**：完成交互程序 **`L11`** 全部 8 题。

4. **L12 第五知识单元：JDBC 数据库访问** — [打开课件](https://www.memopixel.com/course/java/slides/lesson12)
   - **必背三步曲与游标机制（必考）**：
     - 步骤 ①：`DriverManager.getConnection(url, user, password)` 建立连接得到 `Connection`。
     - 步骤 ②：`conn.createStatement()` 创建 `Statement`，`stmt.executeQuery(sql)` 真正执行 `SELECT` 返回 `ResultSet`。
     - 步骤 ③：**`ResultSet` 游标初始位于第一行之前**！必须先调用 `rs.next()`（返回 `true` 移至下一行后才能调用 `rs.getInt("id")` / `rs.getString("name")`；若结果集为空，首次 `rs.next()` 返回 `false`，`while (rs.next())` 循环体执行 0 次）。
     - 用 `try-with-resources` 统一管理 `Connection`、`Statement`、`ResultSet`；运行时通过 `-cp` 指定 MySQL 驱动 JAR（Windows 用分号 `;`，Linux/macOS 用冒号 `:`）。
   - **同步刷题**：完成交互程序 **`L12`** 全部 8 题。

5. **REV 期末综合压轴专项（对齐 `review-a`）** — [打开课件](https://www.memopixel.com/course/java/slides/review-a)
   - 通关交互程序 **`REV`** 全部 13 题，重点攻克：
     - 阅读代码题变式（`try-catch-finally` 循环、`continue`/`break` 删改对比、`Screen`/`TouchScreen` 编译与运行分析、`n = n++`）。
     - 方法设计题（按条件计数与边界检验）。
     - 封装设计题（不变量检查、`IllegalArgumentException`）。
     - OOP 综合设计题（接口 + 抽象类 + 子类 + `Vector<父类>` + `main` 验证）。

### 晚上（约 1.5 小时）：期末限时模拟自测 + 错题本清零 + 速查表过目

1. 在交互程序中开启 **「期末限时模拟卷」**（45 分钟，25 题混合抽考：覆盖基础、阅读、设计），检验全书综合掌握度。
2. 根据模拟卷分单元诊断结果，回看薄弱章节的考点卡片与课件。
3. 清空 **「错题本」**，考前 20 分钟通读下方速查小抄，安心休息。

---

## 五、考前 5 分钟高频易错速查小抄

| 序号 | 高频考点 | 一句话记住不踩坑 |
| :---: | :--- | :--- |
| 1 | JDK / JRE / JVM | `JDK ⊃ JRE ⊃ JVM`；`javac` 编译 `.java→.class`，`java` 启动不加 `.class`。 |
| 2 | 标识符与文件名 | 只能含字母/数字/`_`/`$`，数字不能打头，不能有 `-`/`#`/空格；`public class X` 必须在 `X.java`。 |
| 3 | 整除、取余、自增 | `int/int` 向零截断，`%` 符号随被除数；`n = n++` 最终值不变，单独 `n++` 才加 1。 |
| 4 | 循环与数组 | `do-while` 至少 1 次；`continue` 仍执行 `for` 更新；二维数组 `a.length` 行数、`a[i].length` 第 `i` 行长度。 |
| 5 | 字符串判空 | `charAt(0)` 从 0 起；`"".isEmpty()` 为 `true`，`" ".isEmpty()` 为 `false`；调用前先防 `null`。 |
| 6 | 构造、重载、重写 | 构造无返回类型（无 `void`）；重载看参数列表（仅改返回类型不算）；重写看父子类同签名且权限不缩。 |
| 7 | 多态两步判定 | `父类 ref = new 子类();` → **编译看父类（声明类型），运行看子类（实际类型）**。 |
| 8 | 封装与不变量 | 字段 `private`，构造和 setter 赋值前先检验范围，非法抛 `IllegalArgumentException` 保留原值。 |
| 9 | 修饰符雷区 | `abstract` 不能与 `final` / `private` / `static` / `native` 同用；`static` 方法不能直接用实例成员。 |
| 10 | 接口与抽象类 | 类单继承 `extends`、多实现 `implements`；二者均不能直接 `new`；抽象类可有构造，接口实现方法须 `public`。 |
| 11 | `Vector` 删除 | `remove(0)` 按下标删且后面元素前移；遍历用 `size()` 和 `get(i)` 或增强 `for`。 |
| 12 | 异常与 `finally` | `throw` 抛对象，`throws` 写方法头；`finally` 总会执行；循环内捕获异常后循环继续。 |
| 13 | 文件与流 | 字节流 `FileInputStream`，字符流 `FileReader`；`readLine()` 空行返回 `""`，EOF 返回 `null`；用 `try-with-resources` 自动关闭。 |
| 14 | 线程 / TCP / JDBC | 启动线程用 `Thread.start()`；TCP 服务端用 `accept()` 返回的 `Socket` 回复，UDP 是 `DatagramSocket`；JDBC 游标初始在首行前，必须先 `rs.next()`。 |
