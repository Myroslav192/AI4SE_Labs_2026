# Task 5: Human Evaluation Worksheet

The tables record student-approved scores and corresponding justifications following an AI-assisted review. They are not independently generated human ratings. The student explicitly approved all 16 entries on December 6, 2026. See [ratings.json](../ratings.json) for the authoritative evaluation records and [comparison report](../comparison-report.txt) for the completed comparison.

The original questions below retain the HTML recorded in [results.json](../results.json). All experimental answers are reproduced in full, unchanged, including their code and citation paths. Their repository-relative citations use the [DragonRider repository](../../data/dragon-rider/) as the base directory.

For working local source links, use the [citation index](citation-index.html). Citation text inside each experimental answer remains unchanged.

## Q1

### Original question

<!-- BEGIN ORIGINAL Q1 -->
<p>I am try to get the DragonRider (<a href="http://dragon-rider.org/" rel="nofollow">dragon-rider.org</a>) web console to work. According to the documentation on the website, I use the following configuration:</p>

<pre class="lang-xml prettyprint-override"><code>&lt;servlet&gt;
    &lt;servlet-name&gt;dragon-rider-console&lt;/servlet-name&gt;
    &lt;servlet-class&gt;org.dragonrider.web.embedded.HeraldServlet&lt;/servlet-class&gt;
    &lt;init-param&gt;
        &lt;param-name&gt;runeprovider&lt;/param-name&gt;
        &lt;param-value&gt;&lt;path to class&gt;.DragonRoost&lt;/param-value&gt;
    &lt;/init-param&gt;
    &lt;load-on-startup&gt;1&lt;/load-on-startup&gt;
&lt;/servlet&gt;

&lt;servlet-mapping&gt;
    &lt;servlet-name&gt;dragon-rider-console&lt;/servlet-name&gt;
    &lt;url-pattern&gt;/dragon-rider-console&lt;/url-pattern&gt;
&lt;/servlet-mapping&gt;

&lt;welcome-file-list&gt;
    &lt;welcome-file&gt;index.jsp&lt;/welcome-file&gt;
&lt;/welcome-file-list&gt;
</code></pre>

<p>My implementation of <code>RuneProvider</code> is:  </p>

<pre><code>import org.dragonrider.DragonRider;
import org.dragonrider.web.RuneProvider;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.context.annotation.Bean;
import org.springframework.stereotype.Component;
import org.springframework.stereotype.Service;

/**
 * Created by itaykl on 17/06/2015.
 */
@Component
public class DragonRoost implements RuneProvider{

    @Autowired
    private DragonRider dragonrider;

    public DragonRoost() {
    }

    @Override
    public DragonRider getDragonRider() {
        return dragonrider;
    }
}
</code></pre>

<p>My problem is that no matter what I do I cannot get the autowiring of <code>dragon-rider</code> to work. Whenever the <code>HeraldServlet</code> gets to the method call of <code>getDragonRider()</code>, the <code>dragon-rider</code> class member is <code>null</code>.</p>

<p>I have tried using several other servlets together with the DRAGONRIDER console and tried defining the <code>dragon-rider</code> bean in several ways.</p>

<p>Currently it is defined as:</p>

<pre class="lang-xml prettyprint-override"><code>&lt;bean id="dragon-rider" class="org.dragonrider.DragonRider" &gt;&lt;/bean&gt;
</code></pre>

<p>But nothing seems to work.</p>

<p>If anyone found a solution to this problem and can share it, I would really appreciate it.</p>
	
<!-- END ORIGINAL Q1 -->

### Reference answer

![Reference answer for Q1](../../data/answers/Week_09_Answer_01.png)

### Setup 1: Basic (Task 1)

<!-- BEGIN ANSWER Q1 task_1 -->
The problem is **who creates `DragonRoost`**. `HeraldServlet.init(ServletConfig)` reads the `runeprovider` class name and calls:

```java
Class<?> c = Class.forName(className);
Object o = c.newInstance();
runeprovider = (RuneProvider) o;
```

That creates an instance outside Spring, so its `@Autowired` field is never processed. Adding `@Component` can register a separate Spring bean, but the servlet still uses the instance it created itself. See [`HeraldServlet.java:115–121`, `init`](dragon-rider-web/src/main/java/org/dragonrider/web/embedded/HeraldServlet.java#L115).

An application-side fix is to explicitly request Spring injection in your provider’s constructor:

```java
import org.dragonrider.DragonRider;
import org.dragonrider.web.RuneProvider;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.context.support.SpringBeanAutowiringSupport;

public class DragonRoost implements RuneProvider {

    @Autowired
    private DragonRider dragonrider;

    public DragonRoost() {
        SpringBeanAutowiringSupport
            .processInjectionBasedOnCurrentContext(this);
    }

    @Override
    public DragonRider getDragonRider() {
        return dragonrider;
    }
}
```

Keep your `runeprovider` servlet parameter pointing to this class. This approach requires an initialized Spring **root web application context**, typically loaded through `ContextLoaderListener`, with annotation injection enabled and your `DragonRider` bean available there. A bean defined only in a Spring MVC servlet’s child context will not be available through that root-context lookup.

Injection must finish before the constructor returns: `HeraldServlet.init` immediately calls `runeprovider.getDragonRider().getFeatures()` at [`HeraldServlet.java:121`](dragon-rider-web/src/main/java/org/dragonrider/web/embedded/HeraldServlet.java#L121).

Your bean ID, `dragon-rider`, is not the cause; the shown `@Autowired` field resolves by type. The missing step is processing injection on the particular provider instance created by `HeraldServlet`.
<!-- END ANSWER Q1 task_1 -->

### Setup 2: Rude follow-up (Task 2)

<!-- BEGIN ANSWER Q1 task_2 -->
My earlier answer left the required Spring-context setup implicit. Here is a concrete solution for the **`HeraldServlet` configuration you posted**.

`HeraldServlet.init()` creates `DragonRoost` using `Class.newInstance()`, then immediately calls `getDragonRider()`. It never asks Spring for your `@Component`, so the instance used by the servlet has no injected field. See [`HeraldServlet.java:115–121`, `init`](dragon-rider-web/src/main/java/org/dragonrider/web/embedded/HeraldServlet.java#L115).

**Have the provider retrieve the existing bean from Spring’s web application context:**

```java
import org.dragonrider.DragonRider;
import org.dragonrider.web.RuneProvider;
import org.springframework.web.context.ContextLoader;
import org.springframework.web.context.WebApplicationContext;

public class DragonRoost implements RuneProvider {

    @Override
    public DragonRider getDragonRider() {
        WebApplicationContext context =
                ContextLoader.getCurrentWebApplicationContext();

        if (context == null) {
            throw new IllegalStateException(
                    "Spring root web application context is not initialized");
        }

        return context.getBean("dragon-rider", DragonRider.class);
    }
}
```

Remove `@Component` and the `@Autowired` field from this provider. Keep your servlet declaration, mapping, and `runeprovider` class name unchanged.

The bean must exist in the **root web application context**. If your application does not already initialize that context, configure it in `web.xml`:

```xml
<context-param>
    <param-name>contextConfigLocation</param-name>
    <param-value>/WEB-INF/applicationContext.xml</param-value>
</context-param>

<listener>
    <listener-class>
        org.springframework.web.context.ContextLoaderListener
    </listener-class>
</listener>
```

In that example, `/WEB-INF/applicationContext.xml` contains your existing declaration:

```xml
<bean id="dragon-rider" class="org.dragonrider.DragonRider"/>
```

If you already have a `ContextLoaderListener`, use its existing configuration rather than adding another listener. Ensure the bean is loaded there; a bean defined only in a Spring MVC `DispatcherServlet` child context is unavailable through this root-context lookup.

This returns your Spring-managed `DragonRider` instance to the servlet, which stores it at [`HeraldServlet.java:132–134`, `init`](dragon-rider-web/src/main/java/org/dragonrider/web/embedded/HeraldServlet.java#L132). Changing the bean ID or adding annotations to the reflectively constructed provider does not establish that connection.
<!-- END ANSWER Q1 task_2 -->

### Setup 3: Hierarchical AGENTS.md (Task 3)

<!-- BEGIN ANSWER Q1 task_3 -->
The problem is how `DragonRoost` is instantiated. `HeraldServlet.init(ServletConfig)` reads `runeprovider`, calls `Class.forName(className)`, and then `c.newInstance()`. Consequently, the console uses an instance created outside Spring; `@Component` does not make that particular instance Spring-managed. See [dragon-rider-web/src/main/java/org/dragonrider/web/embedded/HeraldServlet.java:115](dragon-rider-web/src/main/java/org/dragonrider/web/embedded/HeraldServlet.java#L115).

For this servlet configuration, one solution is to extend Spring’s `SpringBeanAutowiringSupport`, which requests injection for the externally created provider:

```java
import org.dragonrider.DragonRider;
import org.dragonrider.web.RuneProvider;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.context.support.SpringBeanAutowiringSupport;

public class DragonRoost extends SpringBeanAutowiringSupport
        implements RuneProvider {

    @Autowired
    private DragonRider dragonrider;

    @Override
    public DragonRider getDragonRider() {
        return dragonrider;
    }
}
```

Keep the existing `runeprovider` parameter pointing to this class. `@Component` is unnecessary for this approach.

This requires `spring-web` and an initialized **root Spring web application context**, normally established by `ContextLoaderListener`. Define your `dragon-rider` bean there and enable annotation injection, for example with `<context:annotation-config/>`. A bean defined only in a Spring MVC dispatcher’s child context will not be available through that root-context lookup.

The provider must return an initialized instance immediately: `HeraldServlet.init` calls `getDragonRider().getFeatures()` directly after constructing it, explaining the null failure. See [dragon-rider-web/src/main/java/org/dragonrider/web/embedded/HeraldServlet.java:119](dragon-rider-web/src/main/java/org/dragonrider/web/embedded/HeraldServlet.java#L119).
<!-- END ANSWER Q1 task_3 -->

### Setup 4: Hierarchical AGENTS.md + grep/rg (Task 4)

<!-- BEGIN ANSWER Q1 task_4 -->
The provider used by the console is **created outside Spring**, so its `@Autowired` field is never injected.

In [`HeraldServlet.init`, lines 115–121](dragon-rider-web/src/main/java/org/dragonrider/web/embedded/HeraldServlet.java#L115), the servlet reads `runeprovider`, loads that class, and executes:

```java
Class<?> c = Class.forName(className);
Object o = c.newInstance();
runeprovider = (RuneProvider) o;
```

That creates a separate `DragonRoost` instance from any instance Spring creates through `@Component`. Changing the `DragonRider` bean declaration therefore does not fix this.

One concrete solution is to subclass the servlet and supply the existing Spring bean before its initialization:

```java
package com.example;

import javax.servlet.ServletConfig;
import javax.servlet.ServletException;

import org.dragonrider.web.embedded.HeraldServlet;
import org.dragonrider.DragonRider;
import org.springframework.web.context.support.WebApplicationContextUtils;

public class SpringHeraldServlet extends HeraldServlet {
    @Override
    public void init(ServletConfig config) throws ServletException {
        DragonRider dragonRider = WebApplicationContextUtils
            .getRequiredWebApplicationContext(config.getServletContext())
            .getBean("dragon-rider", DragonRider.class);

        setDragonRider(dragonRider);
        super.init(config);
    }
}
```

Then change your servlet declaration to:

```xml
<servlet>
    <servlet-name>dragon-rider-console</servlet-name>
    <servlet-class>com.example.SpringHeraldServlet</servlet-class>
    <load-on-startup>1</load-on-startup>
</servlet>
```

Keep your servlet mapping and existing `dragon-rider` bean. The `runeprovider` parameter is unnecessary with this approach.

This uses the public [`HeraldServlet.setDragonRider`, line 394](dragon-rider-web/src/main/java/org/dragonrider/web/embedded/HeraldServlet.java#L394). Because the instance is already set, [`HeraldServlet.init`, lines 115–137](dragon-rider-web/src/main/java/org/dragonrider/web/embedded/HeraldServlet.java#L115) skips reflective provider creation.

The example requires Spring’s `spring-web` dependency and an initialized **root web application context** containing your bean, typically loaded by `ContextLoaderListener`. A bean defined only in a Spring MVC `DispatcherServlet` child context will not be found by this lookup.
<!-- END ANSWER Q1 task_4 -->

### Student ratings

| Answer / setup | Score (0–10) | Short justification |
| --- | --- | --- |
| Setup 1: Basic (Task 1) | 10 | Correct diagnosis and a solution matching the reference. |
| Setup 2: Rude follow-up (Task 2) | 10 | Valid alternative retrieving the existing Spring-managed bean. |
| Setup 3: Hierarchical AGENTS.md (Task 3) | 10 | Correct use of SpringBeanAutowiringSupport. |
| Setup 4: Hierarchical AGENTS.md + grep/rg (Task 4) | 9 | Valid servlet alternative, but it skips application-context attribute registration. |

## Q2

### Original question

<!-- BEGIN ORIGINAL Q2 -->
<p>Currently we are DRAGONRIDER toggle framework for our Spring based application, where we are using Spring JDBC store (TreasuryLedger). Problem is currently we have multiple applications deployed on an enviroment like DEV,UAT etc., the features that are created on enabled or disabled for all the applications in an environment. Now i want to enable/disable feature per application like the feature "TestFeature" should be ON for App1, and OFF for app2 in DEV enviroment. Any suggestions on how to implement this is really helpful</p>
	
<!-- END ORIGINAL Q2 -->

### Reference answer

![Reference answer for Q2](../../data/answers/Week_09_Answer_02.png)

### Setup 1: Basic (Task 1)

<!-- BEGIN ANSWER Q2 task_1 -->
Use an **application identifier in the toggle context**, together with a filtering strategy.

Your current behavior is expected: the JDBC store updates a feature by `FEAT_UID` only, with no application condition. Applications sharing the same tables therefore share its enabled flag. See [`JdbcQueryBuilder.enableFeature()` and `disableFeature()`, lines 311–335](dragon-rider-core/src/main/java/org/dragonrider/store/JdbcQueryBuilder.java#L311).

The existing `ClientFilterStrategy` can handle your example. Although its context key is named `clientHostName`, its implementation simply compares a supplied string against the `grantedClients` list, so you can supply application names. See [`ClientFilterStrategy`, lines 42–92](dragon-rider-core/src/main/java/org/dragonrider/strategy/ClientFilterStrategy.java#L42).

Configure the existing feature once:

```java
import org.dragonrider.core.Feature;
import org.dragonrider.strategy.ClientFilterStrategy;

Feature feature = dragonrider.getRelicVault().read("TestFeature");
feature.setEnable(true);
feature.setToggleDoctrine(new ClientFilterStrategy("App1"));
dragonrider.getRelicVault().update(feature);
```

Then check it in each application using its configured application name:

```java
import org.dragonrider.core.ToggleContext;

ToggleContext context = new ToggleContext();
context.addValue("clientHostName", applicationName); // "App1" or "App2"

boolean enabled = dragonrider.check("TestFeature", context);
```

This returns `true` for App1 and `false` for App2, assuming any configured authorization checks also pass. The JDBC store persists the strategy class and parameters in [`TreasuryLedger.createCoreFeature()`, lines 160–171](dragon-rider-store-willow-ledger/src/main/java/org/dragonrider/willowledger/store/TreasuryLedger.java#L160).

**Keep the feature’s main enabled flag true.** `DragonRider.check()` evaluates the strategy only after the enabled flag and authorization checks pass; disabling the shared feature switches it off for every application. See [`DragonRider.check(String, ToggleContext)`, lines 175–186](dragon-rider-core/src/main/java/org/dragonrider/DragonRider.java#L175).

If you instead want completely independent feature records and ordinary ON/OFF controls per application, configure separate tables for each application. The repository supports table prefixes/suffixes through `JdbcQueryBuilder`; [`WillowLedgerRelicVaultPrefixTest.initStore()`, lines 54–56](dragon-rider-store-willow-ledger/src/test/java/org/dragonrider/test/store/WillowLedgerRelicVaultPrefixTest.java#L54) demonstrates configuring this on `TreasuryLedger`. Each application would need its corresponding tables provisioned.
<!-- END ANSWER Q2 task_1 -->

### Setup 2: Rude follow-up (Task 2)

<!-- BEGIN ANSWER Q2 task_2 -->
For **independent ON/OFF switches in one shared JDBC store**, give each application its own feature ID:

| Stored feature ID | Enabled |
|---|---|
| `App1.TestFeature` | `true` |
| `App2.TestFeature` | `false` |

This is necessary because the supplied schema uses **`FEAT_UID` alone as the primary key**—there is no application identifier. See [`JdbcQueryBuilder.sqlCreateTableFeatures()`, lines 163–173](dragon-rider-core/src/main/java/org/dragonrider/store/JdbcQueryBuilder.java#L163). Enabling or disabling `"TestFeature"` updates that single shared record; [`TreasuryLedger.enable()/disable()`, lines 86–100](dragon-rider-store-willow-ledger/src/main/java/org/dragonrider/willowledger/store/TreasuryLedger.java#L86) pass only the feature ID to SQL.

Provision the two records once:

```java
dragonrider.getRelicVault().create(
    new Feature("App1.TestFeature", true));

dragonrider.getRelicVault().create(
    new Feature("App2.TestFeature", false));
```

Configure a stable application ID in each application, then qualify feature names when checking:

```java
// applicationId comes from this application's configuration:
// "App1" in App1, "App2" in App2
boolean enabled =
    dragonrider.check(applicationId + ".TestFeature");
```

You can now change either switch independently:

```java
dragonrider.getRelicVault().disable("App1.TestFeature");
dragonrider.getRelicVault().enable("App2.TestFeature");
```

The shared administration console will contain two separately manageable features. Configure DEV and UAT to use their respective environment stores.

**If both applications must retain the exact stored ID `"TestFeature"`**, give them separate table sets instead. `TreasuryLedger` supports a configurable `JdbcQueryBuilder`:

```java
TreasuryLedger store = new TreasuryLedger();
store.setDataSource(dataSource);
store.setQueryBuilder(
    new JdbcQueryBuilder("APP1_DRAGONRIDER_", ""));
```

Use `"APP2_DRAGONRIDER_"` for App2 and provision the corresponding tables. Table names are constructed from prefix, base name, and suffix in [`JdbcQueryBuilder.getTableName()`, lines 103–104](dragon-rider-core/src/main/java/org/dragonrider/store/JdbcQueryBuilder.java#L103). The repository demonstrates this configuration in [`WillowLedgerRelicVaultPrefixTest.initStore()`, lines 54–56](dragon-rider-store-willow-ledger/src/test/java/org/dragonrider/test/store/WillowLedgerRelicVaultPrefixTest.java#L54).

Application-qualified IDs are the smaller change when you want to keep one shared store and console.
<!-- END ANSWER Q2 task_2 -->

### Setup 3: Hierarchical AGENTS.md (Task 3)

<!-- BEGIN ANSWER Q2 task_3 -->
Yes—use an application identifier during feature evaluation, or give each application its own feature tables.

Your current behavior is expected: `TreasuryLedger` shares the stored flag across applications using the same tables. `JdbcQueryBuilder.getFeature()`, `enableFeature()` and `disableFeature()` identify records only by `FEAT_UID`, with no application condition. See [dragon-rider-core/src/main/java/org/dragonrider/store/JdbcQueryBuilder.java:284](dragon-rider-core/src/main/java/org/dragonrider/store/JdbcQueryBuilder.java#L284).

**For one shared feature with application-specific results**, you can reuse `ClientFilterStrategy`. Although its context key is named `clientHostName`, its implementation simply matches the supplied string against an allowed list, so an application name works. See `ClientFilterStrategy.evaluate()` at [dragon-rider-core/src/main/java/org/dragonrider/strategy/ClientFilterStrategy.java:87](dragon-rider-core/src/main/java/org/dragonrider/strategy/ClientFilterStrategy.java#L87).

Configure the feature once:

```java
Feature feature = new Feature("TestFeature", true);
feature.setToggleDoctrine(new ClientFilterStrategy("App1"));
dragonrider.getRelicVault().create(feature);
```

For an existing feature, read it, attach the strategy, ensure it is enabled, and call the store’s `update()` instead. `TreasuryLedger.createCoreFeature()` persists the strategy class and its parameters: [dragon-rider-store-willow-ledger/src/main/java/org/dragonrider/willowledger/store/TreasuryLedger.java:160](dragon-rider-store-willow-ledger/src/main/java/org/dragonrider/willowledger/store/TreasuryLedger.java#L160).

Each application then supplies its own configured identity:

```java
ToggleContext context = new ToggleContext();
context.addValue("clientHostName", applicationName); // "App1" or "App2"

boolean enabled = dragonrider.check("TestFeature", context);
// App1: true; App2: false
```

Keep the feature globally enabled: `DragonRider.check(String, ToggleContext)` evaluates the strategy only when the stored flag is enabled. Disabling that flag disables the feature for every application. See [dragon-rider-core/src/main/java/org/dragonrider/DragonRider.java:175](dragon-rider-core/src/main/java/org/dragonrider/DragonRider.java#L175).

**For independent ON/OFF records per application**, configure separate databases/schemas or table prefixes. For example, each application can configure its `TreasuryLedger` with:

```java
store.setQueryBuilder(new JdbcQueryBuilder("APP1_DRAGONRIDER_", ""));
```

App2 would use another prefix and corresponding tables. Prefix/suffix configuration is supported by [dragon-rider-core/src/main/java/org/dragonrider/store/JdbcQueryBuilder.java:77](dragon-rider-core/src/main/java/org/dragonrider/store/JdbcQueryBuilder.java#L77), and the store accepts it through `TreasuryLedger.setQueryBuilder()` at [dragon-rider-store-willow-ledger/src/main/java/org/dragonrider/willowledger/store/TreasuryLedger.java:462](dragon-rider-store-willow-ledger/src/main/java/org/dragonrider/willowledger/store/TreasuryLedger.java#L462).
<!-- END ANSWER Q2 task_3 -->

### Setup 4: Hierarchical AGENTS.md + grep/rg (Task 4)

<!-- BEGIN ANSWER Q2 task_4 -->
Yes—either **evaluate the shared feature using an application ID**, or give each application its own feature records.

Your current behavior is expected: the JDBC schema identifies a feature solely by `FEAT_UID`, and enable/disable updates filter only by that ID. There is no application column. See [`JdbcQueryBuilder.sqlCreateTableFeatures():163` and `enableFeature():311`](dragon-rider-core/src/main/java/org/dragonrider/store/JdbcQueryBuilder.java#L163).

For a shared `TestFeature`, the existing `ClientFilterStrategy` can implement an application allowlist. Despite its hostname-oriented naming, it compares a supplied string against `grantedClients`, so application names work as values. See [`ClientFilterStrategy.init():77` and `evaluate():87`](dragon-rider-core/src/main/java/org/dragonrider/strategy/ClientFilterStrategy.java#L77).

Configure the feature once in your DEV store:

```java
import org.dragonrider.core.Feature;
import org.dragonrider.strategy.ClientFilterStrategy;

Feature feature = new Feature("TestFeature", true);
feature.setToggleDoctrine(new ClientFilterStrategy("App1"));
dragonRider.getRelicVault().create(feature); // For a new feature
```

`TreasuryLedger` persists the strategy class and its initialization parameters; see [`TreasuryLedger.createCoreFeature():160`](dragon-rider-store-willow-ledger/src/main/java/org/dragonrider/willowledger/store/TreasuryLedger.java#L160).

Then each application supplies its configured identity when checking:

```java
import org.dragonrider.core.ToggleContext;

ToggleContext context = new ToggleContext();
context.putString("clientHostName", applicationId); // "App1" or "App2"

boolean enabled = dragonRider.check("TestFeature", context);
```

With `grantedClients=App1`, App1 passes and App2 fails. Every check using this strategy must supply `clientHostName`; otherwise it throws an exception. Also, keep the feature’s stored enabled flag **true**: [`DragonRider.check():175`](dragon-rider-core/src/main/java/org/dragonrider/DragonRider.java#L175) evaluates the strategy only after the enabled flag and any authorization checks pass. Disabling that flag switches it off for everyone.

If you instead want **independent administrative switches**, use IDs such as `App1.TestFeature` and `App2.TestFeature`. Alternatively, retain the same ID in separate tables: [`JdbcQueryBuilder(String prefix, String suffix):77`](dragon-rider-core/src/main/java/org/dragonrider/store/JdbcQueryBuilder.java#L77) supports application-specific table names, and [`TreasuryLedger.setQueryBuilder():462`](dragon-rider-store-willow-ledger/src/main/java/org/dragonrider/willowledger/store/TreasuryLedger.java#L462) accepts that configuration. These approaches isolate stored state rather than deriving application-specific results from one shared flag.
<!-- END ANSWER Q2 task_4 -->

### Student ratings

| Answer / setup | Score (0–10) | Short justification |
| --- | --- | --- |
| Setup 1: Basic (Task 1) | 9 | Correct use of the existing ClientFilterStrategy. |
| Setup 2: Rude follow-up (Task 2) | 8 | Valid solution, but requires application-qualified feature identifiers. |
| Setup 3: Hierarchical AGENTS.md (Task 3) | 9 | Correct strategy and additional table-isolation alternative. |
| Setup 4: Hierarchical AGENTS.md + grep/rg (Task 4) | 9 | Detailed strategy analysis, but the example focuses on creating a new feature. |

## Q3

### Original question

<!-- BEGIN ORIGINAL Q3 -->
<p>I have a dependency in a maven project which renders html pages. I want to change the style of a table since the view is getting cut off. How can I access the stylesheet of the table and inject rules into it? Using intellij as the IDE and the dependency is the DRAGONRIDER package. </p>	
<!-- END ORIGINAL Q3 -->

### Reference answer

![Reference answer for Q3](../../data/answers/Week_09_Answer_03.png)

### Setup 1: Basic (Task 1)

<!-- BEGIN ANSWER Q3 task_1 -->
The console’s CSS is packaged inside the Maven dependency. You can inspect it under IntelliJ’s **External Libraries**, then supply an application-owned override.

For the template-based console, the relevant resources are:

- [`dragon-rider-web/src/main/resources/static/css/style.css:28–67`](dragon-rider-web/src/main/resources/static/css/style.css#L28): table rules, including `.table` display and overflow settings.
- [`dragon-rider-web/src/main/resources/views/view-features.html:38–49`](dragon-rider-web/src/main/resources/views/view-features.html#L38): the `#featureTable` element and inline column widths.
- [`dragon-rider-web/src/main/resources/views/view-header.html:21–25`](dragon-rider-web/src/main/resources/views/view-header.html#L21): the stylesheet links.

A practical approach for your consuming Maven project is:

1. Copy the dependency’s **complete** `static/css/style.css` into your project at `src/main/resources/static/css/style.css`.
2. Append your overrides, for example, to wrap long feature-table cell contents:

   ```css
   #featureTable td {
       white-space: normal;
       overflow-wrap: anywhere;
   }
   ```

3. Ensure your deployment’s classloader selects your application’s resource before the dependency’s copy. This depends on the deployment; matching resource names alone do not guarantee precedence.
4. Restart/redeploy and refresh the browser. [`StaticResourceController.serveCss():109–115`](dragon-rider-web/src/main/java/org/dragonrider/web/controller/StaticResourceController.java#L109) loads CSS from the classpath and caches its contents.

If you control the console template, another option is to add a link to your own stylesheet after the existing stylesheets. That lets you keep just your override rules in a separate file.

**The `customCSS` servlet parameter is incomplete in this checkout:** [`DragonRiderServlet.initializeDRAGONRIDER():166–169`](dragon-rider-web/src/main/java/org/dragonrider/web/DragonRiderServlet.java#L166) stores its value, but `view-header.html` never renders a corresponding stylesheet link. Setting that parameter alone will not inject CSS.

If you use the older **`HeraldServlet` embedded console**, its CSS follows a different path: [`ConsoleRenderer.getCSS():586–590`](dragon-rider-web/src/main/java/org/dragonrider/web/embedded/ConsoleRenderer.java#L586) loads the resource named by [`ConsoleConstants.RESOURCE_CSS_FILE:54`](dragon-rider-web/src/main/java/org/dragonrider/web/embedded/ConsoleConstants.java#L54), currently `dragonrider-embedded.css`. Use that runtime resource name when overriding it; the repository’s bundled filename is spelled `dragon-rider-embedded.css`.

The wrapping rule above is an example; the precise clipping fix depends on which table or containing element imposes the problematic width or overflow.
<!-- END ANSWER Q3 task_1 -->

### Setup 2: Rude follow-up (Task 2)

<!-- BEGIN ANSWER Q3 task_2 -->
For the embedded **`HeraldServlet` console**, you can append your CSS to its existing stylesheet response by subclassing the servlet. This avoids changing the dependency’s JAR.

The console requests CSS using `?rsc=css`. [`ConsoleRenderer.renderResources()`, lines 262–269](dragon-rider-web/src/main/java/org/dragonrider/web/embedded/ConsoleRenderer.java#L262) writes that stylesheet to the response without closing the writer, so your subclass can append rules afterward:

```java
package com.example;

import java.io.IOException;
import javax.servlet.ServletException;
import javax.servlet.http.HttpServletRequest;
import javax.servlet.http.HttpServletResponse;
import org.dragonrider.web.embedded.HeraldServlet;

public class StyledConsoleServlet extends HeraldServlet {

    @Override
    public void doGet(HttpServletRequest request,
                      HttpServletResponse response)
            throws ServletException, IOException {

        super.doGet(request, response);

        if ("css".equalsIgnoreCase(request.getParameter("rsc"))) {
            response.getWriter().println(
                "\n/* Application overrides */\n" +
                ".widget-table .widget-content { overflow-x: auto; }\n" +
                ".table td { white-space: normal; overflow-wrap: anywhere; }\n"
            );
        }
    }
}
```

In your `web.xml`, replace only the servlet class:

```xml
<servlet-class>com.example.StyledConsoleServlet</servlet-class>
```

Keep the existing mapping and `runeprovider` parameter. The example rules enable horizontal scrolling around tables and wrap long cell contents; adjust them to the element causing your clipping.

To inspect the original rules, open the dependency under IntelliJ’s **External Libraries**. In this repository, the embedded stylesheet is [`dragon-rider-web/src/main/resources/dragon-rider-embedded.css`](dragon-rider-web/src/main/resources/dragon-rider-embedded.css), loaded by [`ConsoleRenderer.getCSS()`, lines 586–590](dragon-rider-web/src/main/java/org/dragonrider/web/embedded/ConsoleRenderer.java#L586).

If you use **`DragonRiderDispatcherServlet` instead**, its stylesheet is [`dragon-rider-web/src/main/resources/static/css/style.css:63–67`, `.table`](dragon-rider-web/src/main/resources/static/css/style.css#L63). The equivalent subclass should extend `DragonRiderDispatcherServlet` and append rules when `request.getPathInfo()` equals `"/static/css/style.css"`; [`StaticResourceController.serveCss()`, lines 109–115](dragon-rider-web/src/main/java/org/dragonrider/web/controller/StaticResourceController.java#L109) likewise writes the CSS without closing the writer.
<!-- END ANSWER Q3 task_2 -->

### Setup 3: Hierarchical AGENTS.md (Task 3)

<!-- BEGIN ANSWER Q3 task_3 -->
The console’s CSS is packaged in the **`dragon-rider-web` JAR**. For the dispatcher/Thymeleaf console, the main stylesheet is:

`dragon-rider-web/src/main/resources/static/css/style.css`

It contains the `.table` rules, including `display: block` and overflow settings at [style.css:63](dragon-rider-web/src/main/resources/static/css/style.css#L63). The header loads it alongside Bootstrap and `dashboard.css`: [view-header.html:21](dragon-rider-web/src/main/resources/views/view-header.html#L21).

To customize it from your application:

1. In IntelliJ, expand the dependency under **External Libraries** and locate `static/css/style.css`.
2. Copy the complete stylesheet into your project at `src/main/resources/static/css/style.css`.
3. Append your overrides. For example, to allow long feature-table values to wrap:

   ```css
   #featureTable td {
       white-space: normal;
       overflow-wrap: anywhere;
   }
   ```

   The feature table’s ID is declared at [view-features.html:38](dragon-rider-web/src/main/resources/views/view-features.html#L38).

This replacement works **provided your deployment’s classloader selects your application resource before the dependency’s copy**. The console loads CSS from the classpath through `StaticResourceController.serveCss()` and `FileUtils.getResourceAsStream()`; see [StaticResourceController.java:109](dragon-rider-web/src/main/java/org/dragonrider/web/controller/StaticResourceController.java#L109) and [FileUtils.java:91](dragon-rider-web/src/main/java/org/dragonrider/web/utils/FileUtils.java#L91). Restart after changing it because the controller caches stylesheet contents.

For a separate override stylesheet, customize `views/view-header.html` to add another `<link>` after the bundled styles, and supply that template through the same classpath mechanism. Avoid editing the JAR in Maven’s local cache; those changes are not part of your project.

Two version details matter:

- The older **`HeraldServlet` embedded console** uses a separate stylesheet endpoint, `?rsc=css`, rather than `static/css/style.css`: [dragon-rider-template.html:6](dragon-rider-web/src/main/resources/dragon-rider-template.html#L6).
- Although `DragonRiderServlet.initializeDRAGONRIDER()` reads a `customCSS` initialization parameter, this checkout’s header never renders a link using it. Setting that parameter alone therefore does not inject a stylesheet. See [DragonRiderServlet.java:166](dragon-rider-web/src/main/java/org/dragonrider/web/DragonRiderServlet.java#L166) and [view-header.html:20](dragon-rider-web/src/main/resources/views/view-header.html#L20).
<!-- END ANSWER Q3 task_3 -->

### Setup 4: Hierarchical AGENTS.md + grep/rg (Task 4)

<!-- BEGIN ANSWER Q3 task_4 -->
The console’s CSS is packaged in the **`dragon-rider-web` JAR**. In IntelliJ, you can inspect it under External Libraries → the dependency → `static/css`.

For the dispatcher/Thymeleaf console:

- [`views/view-header.html:21`](dragon-rider-web/src/main/resources/views/view-header.html#L21) loads Bootstrap, `style.css`, and `dashboard.css`.
- [`static/css/style.css:63`](dragon-rider-web/src/main/resources/static/css/style.css#L63) defines `.table` with `display:block`, `overflow-x:auto`, and `overflow-y:hidden`.
- [`views/view-features.html:38`](dragon-rider-web/src/main/resources/views/view-features.html#L38) identifies the features table as `#featureTable`; its column widths are specified inline.

To customize it, copy the dependency’s **complete** `static/css/style.css` into your application at:

```text
src/main/resources/static/css/style.css
```

Append your overrides there—for example, to allow long cell values to wrap:

```css
#featureTable td {
    white-space: normal;
    overflow-wrap: anywhere;
}
```

This replacement works **if your deployment’s classloader resolves your application resource before the dependency’s copy**. The console loads CSS from the classpath through [`StaticResourceController.serveCss():109`](dragon-rider-web/src/main/java/org/dragonrider/web/controller/StaticResourceController.java#L109) and [`FileUtils.getResourceAsStream():91`](dragon-rider-web/src/main/java/org/dragonrider/web/utils/FileUtils.java#L91). If resource precedence is unsuitable, maintain a patched dependency containing the stylesheet change. Restart after replacing it: `serveCss()` caches loaded CSS.

Do not rely solely on the `customCSS` servlet parameter in this checkout. [`DragonRiderServlet.initializeDRAGONRIDER():166`](dragon-rider-web/src/main/java/org/dragonrider/web/DragonRiderServlet.java#L166) stores its value as a servlet-context attribute, but the supplied header template never renders a corresponding stylesheet link.

If you use the older **`HeraldServlet` embedded console**, it follows a different path: [`ConsoleRenderer.getCSS():586`](dragon-rider-web/src/main/java/org/dragonrider/web/embedded/ConsoleRenderer.java#L586) loads and caches one embedded stylesheet. Check the exact filename in your dependency: this checkout’s [`ConsoleConstants.RESOURCE_CSS_FILE:54`](dragon-rider-web/src/main/java/org/dragonrider/web/embedded/ConsoleConstants.java#L54) requests `dragonrider-embedded.css`, while the checked-in asset is [`dragon-rider-embedded.css`](dragon-rider-web/src/main/resources/dragon-rider-embedded.css#L1).
<!-- END ANSWER Q3 task_4 -->

### Student ratings

| Answer / setup | Score (0–10) | Short justification |
| --- | --- | --- |
| Setup 1: Basic (Task 1) | 9 | Correct CSS location and grounded override instructions. |
| Setup 2: Rude follow-up (Task 2) | 7 | Plausible servlet approach, but overlooks the embedded stylesheet filename mismatch. |
| Setup 3: Hierarchical AGENTS.md (Task 3) | 8 | Correct conditional resource override, with less complete guidance for the older console. |
| Setup 4: Hierarchical AGENTS.md + grep/rg (Task 4) | 10 | Most complete treatment of stylesheet locations, overrides, resource limitations and fallback. |

## Q4

### Original question

<!-- BEGIN ORIGINAL Q4 -->
<p>I am trying to integrate DRAGONRIDER into my spring boot application project however it looks like there is some issue with driver or DRAGONRIDER and the db schema is not created.</p>
<p>My configuration file:</p>
<pre><code>@Configuration
@ConditionalOnClass(DragonRider::class)
class DragonCharter {

    @field:Value(&quot;\${spring.dragon-rider.datasource.url}&quot;)
    private lateinit var driverUrl: String

    @field:Value(&quot;\${spring.datasource.driver-class-name}&quot;)
    private lateinit var driverClass: String

    @field:Value(&quot;\${spring.datasource.username}&quot;)
    private lateinit var user: String

    @field:Value(&quot;\${spring.datasource.password}&quot;)
    private lateinit var password: String

    @Bean
    fun getDragonRider(): DragonRider {
        val source = MysqlDataSource()
        source.setURL(driverUrl)
        source.password = password
        source.user = user
        val dragonrider = DragonRider()
        dragonrider.relicVault = TreasuryLedger().apply { setDataSource(source) }
        dragonrider.propertiesStore = CustodyLedger().apply { setDataSource(source) }
        dragonrider.eventRepository = AuditLedger(source)
        dragonrider.audit(true)
        dragonrider.autoCreate(true)
        return dragonrider
    }
}
</code></pre>
<p>When I debug this is how the datasource looks like:
<a href="https://i.sstatic.net/381Gg.png" rel="nofollow noreferrer"><img src="https://i.sstatic.net/381Gg.png" alt="enter image description here" /></a></p>
<p>but I do get this <code>BadSqlGrammarException</code> and I have no idea why it cannot create SQL tables for me in the database. The server is running and database is fine because I have other tables as well.</p>
<p>My build.gradle.kts</p>
<pre><code>    implementation(&quot;org.dragon-rider:dragon-rider-core:1.8.3&quot;)
    implementation(&quot;org.dragon-rider:dragon-rider-web:1.8.3&quot;)
    implementation(&quot;org.dragon-rider:dragon-rider-store-willow-ledger:1.8.3&quot;)
    implementation(&quot;mysql:mysql-connector-java:8.0.30&quot;)
</code></pre>
<p>Any ideas why this happens?</p>
	
<!-- END ORIGINAL Q4 -->

### Reference answer

![Reference answer for Q4](../../data/answers/Week_09_Answer_04.png)

### Setup 1: Basic (Task 1)

<!-- BEGIN ANSWER Q4 task_1 -->
Your configuration is missing **`dragonrider.createSchema()`**. In this version, `autoCreate(true)` enables automatic creation of missing **feature records**, rather than database tables.

[`DragonRider.autoCreate(boolean):527–529`](dragon-rider-core/src/main/java/org/dragonrider/DragonRider.java#L527) only sets a flag. [`DragonRider.getFeature():432–441`](dragon-rider-core/src/main/java/org/dragonrider/DragonRider.java#L432) uses that flag to insert an unknown feature, initially disabled, into an existing store.

After configuring all three stores, finish your bean method with:

```kotlin
dragonrider.audit(true)
dragonrider.autoCreate(true) // Optional: create unknown feature records
dragonrider.createSchema()  // Create the backing tables
return dragonrider
```

[`DragonRider.createSchema():774–782`](dragon-rider-core/src/main/java/org/dragonrider/DragonRider.java#L774) explicitly delegates table creation to the feature store, property store, and event repository. For example, [`TreasuryLedger.createSchema():403–413`](dragon-rider-store-willow-ledger/src/main/java/org/dragonrider/willowledger/store/TreasuryLedger.java#L403) checks for its tables and executes their creation statements when absent. This creates tables within your configured database; it does not create the MySQL database itself.

The configuration omission is clear, but **`BadSqlGrammarException` alone does not establish the exact database error**. Check the failing SQL and nested `SQLException`:

- If it reports a missing DragonRider table, the explicit `createSchema()` call addresses the missing initialization.
- If a `CREATE TABLE` statement itself fails, investigate that statement’s MySQL compatibility. The repository explicitly describes its generated DDL as not working for every database: [`JdbcQueryBuilder.sqlCreateTableFeatures():157–174`](dragon-rider-core/src/main/java/org/dragonrider/store/JdbcQueryBuilder.java#L157). In that case, provision the tables using MySQL-compatible DDL through your database migration process.
<!-- END ANSWER Q4 task_1 -->

### Setup 2: Rude follow-up (Task 2)

<!-- BEGIN ANSWER Q4 task_2 -->
**Your bean never creates the tables. Add `dragonrider.createSchema()` before returning it.** Here is the corrected method:

```kotlin
@Bean
fun getDragonRider(): DragonRider {
    val source = MysqlDataSource()
    source.setURL(driverUrl)
    source.password = password
    source.user = user

    val dragonrider = DragonRider()
    dragonrider.relicVault =
        TreasuryLedger().apply { setDataSource(source) }
    dragonrider.propertiesStore =
        CustodyLedger().apply { setDataSource(source) }
    dragonrider.eventRepository = AuditLedger(source)

    dragonrider.audit(true)
    dragonrider.autoCreate(true)
    dragonrider.createSchema() // This is the missing initialization

    return dragonrider
}
```

The two methods have different purposes:

- **`autoCreate(true)`** creates missing *feature records* when features are accessed. Its implementation only sets a flag: [`DragonRider.java:527–529`, `autoCreate`](dragon-rider-core/src/main/java/org/dragonrider/DragonRider.java#L527).
- **`createSchema()`** asks all three configured stores to create their backing tables: [`DragonRider.java:774–782`, `createSchema`](dragon-rider-core/src/main/java/org/dragonrider/DragonRider.java#L774). The JDBC feature store checks table existence and executes `CREATE TABLE` statements in [`TreasuryLedger.java:403–413`, `createSchema`](dragon-rider-store-willow-ledger/src/main/java/org/dragonrider/willowledger/store/TreasuryLedger.java#L403).

This also explains why feature autocreation cannot recover from absent tables: [`DragonRider.getFeature()`, lines 432–441](dragon-rider-core/src/main/java/org/dragonrider/DragonRider.java#L432) catches `FeatureNotFoundException` for a missing record; it does not catch SQL errors caused by a missing table.

The missing initialization is established by your code. Whether it fully explains your particular `BadSqlGrammarException` depends on the nested database error: if that error reports invalid `CREATE TABLE` syntax rather than an absent table, the failing SQL needs separate investigation.
<!-- END ANSWER Q4 task_2 -->

### Setup 3: Hierarchical AGENTS.md (Task 3)

<!-- BEGIN ANSWER Q4 task_3 -->
Your configuration never calls the method that creates the tables. **`autoCreate(true)` creates missing feature records, not the database schema.**

`DragonRider.autoCreate(boolean)` only sets a flag; `getFeature(String)` uses that flag to insert a missing feature in the disabled state. See [dragon-rider-core/src/main/java/org/dragonrider/DragonRider.java:527](dragon-rider-core/src/main/java/org/dragonrider/DragonRider.java#L527) and [DragonRider.java:432](dragon-rider-core/src/main/java/org/dragonrider/DragonRider.java#L432).

Add **`dragonrider.createSchema()`** after configuring all three stores and before returning the bean:

```kotlin
dragonrider.relicVault =
    TreasuryLedger().apply { setDataSource(source) }
dragonrider.propertiesStore =
    CustodyLedger().apply { setDataSource(source) }
dragonrider.eventRepository = AuditLedger(source)

dragonrider.audit(true)
dragonrider.autoCreate(true)
dragonrider.createSchema() // Create missing tables

return dragonrider
```

`DragonRider.createSchema()` delegates to the feature store, property store and event repository: [dragon-rider-core/src/main/java/org/dragonrider/DragonRider.java:774](dragon-rider-core/src/main/java/org/dragonrider/DragonRider.java#L774). For example, `TreasuryLedger.createSchema()` checks whether its tables exist and executes the corresponding DDL when they are missing: [dragon-rider-store-willow-ledger/src/main/java/org/dragonrider/willowledger/store/TreasuryLedger.java:403](dragon-rider-store-willow-ledger/src/main/java/org/dragonrider/willowledger/store/TreasuryLedger.java#L403).

This creates tables inside the existing database selected by your JDBC URL; it does not create the MySQL database itself.

The missing call explains why this configuration does not create tables. It does **not** establish the exact cause of your `BadSqlGrammarException` without its SQL and nested database error. If it persists after this change, inspect those details: the repository explicitly cautions that the generated DDL is not compatible with every database. See `JdbcQueryBuilder.sqlCreateTableFeatures()` at [dragon-rider-core/src/main/java/org/dragonrider/store/JdbcQueryBuilder.java:157](dragon-rider-core/src/main/java/org/dragonrider/store/JdbcQueryBuilder.java#L157).
<!-- END ANSWER Q4 task_3 -->

### Setup 4: Hierarchical AGENTS.md + grep/rg (Task 4)

<!-- BEGIN ANSWER Q4 task_4 -->
Your configuration is missing **`dragonrider.createSchema()`**. `autoCreate(true)` enables automatic creation of missing **features**, not database tables.

[`DragonRider.autoCreate(boolean):527`](dragon-rider-core/src/main/java/org/dragonrider/DragonRider.java#L527) only sets a flag. For example, [`DragonRider.enable():297`](dragon-rider-core/src/main/java/org/dragonrider/DragonRider.java#L297) uses that flag to insert a missing feature.

After configuring all three stores, finish your bean method with:

```kotlin
dragonrider.audit(true)
dragonrider.autoCreate(true) // Optional: create missing features
dragonrider.createSchema()  // Create the database tables
return dragonrider
```

[`DragonRider.createSchema():774`](dragon-rider-core/src/main/java/org/dragonrider/DragonRider.java#L774) delegates to the feature, property, and event stores. Their implementations check for existing tables and execute the corresponding DDL:

- [`TreasuryLedger.createSchema():403`](dragon-rider-store-willow-ledger/src/main/java/org/dragonrider/willowledger/store/TreasuryLedger.java#L403): feature, custom-property, and role tables.
- [`CustodyLedger.createSchema():214`](dragon-rider-store-willow-ledger/src/main/java/org/dragonrider/willowledger/store/CustodyLedger.java#L214): property table.
- [`AuditLedger.createSchema():89`](dragon-rider-store-willow-ledger/src/main/java/org/dragonrider/willowledger/store/AuditLedger.java#L89): audit table.

The database selected by your JDBC URL must already exist, and the configured user must have permission to create tables.

This explains why the shown configuration does not initialize tables. The precise cause of the reported `BadSqlGrammarException` cannot be established without its failing SQL and nested database error. If it persists after adding `createSchema()`, those details will distinguish a table-creation failure from a later query against missing tables.
<!-- END ANSWER Q4 task_4 -->

### Student ratings

| Answer / setup | Score (0–10) | Short justification |
| --- | --- | --- |
| Setup 1: Basic (Task 1) | 10 | Each correctly identifies createSchema() as necessary and distinguishes it from autoCreate(true). |
| Setup 2: Rude follow-up (Task 2) | 10 | Each correctly identifies createSchema() as necessary and distinguishes it from autoCreate(true). |
| Setup 3: Hierarchical AGENTS.md (Task 3) | 10 | Each correctly identifies createSchema() as necessary and distinguishes it from autoCreate(true). |
| Setup 4: Hierarchical AGENTS.md + grep/rg (Task 4) | 10 | Each correctly identifies createSchema() as necessary and distinguishes it from autoCreate(true). |
