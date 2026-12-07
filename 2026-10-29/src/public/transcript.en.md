Hello everyone. I'm delighted to be here today in Bordeaux to talk to you about a topic I really enjoy: Vite.

Before we go any further, I'd like us to take a quick photo together as a souvenir. If you don't want to be in the photo, just put both hands on your head. Awesome.

Some quick context on Vite: it's a tool that's everywhere. Pick a framework you know: if it isn't Next, then it has Vite in it. It's used by Angular, React, Vue, Nuxt, Astro, TanStack, and plenty of others.

The interesting question is: why is Vite so universally popular? Because it's a bundler unlike the others. The word "bundler" might not mean much to everyone; I'll explain what it is a little later.

Some of you may know Webpack, which until recently was the most widely used bundler on the web and has seen a lot of use over the last 10 years. But as you can see right here, it's starting to level off.

That's because it's no longer alone: we now have Vite, Rspack, Snowpack, SWC, and others. And as you can see, Vite is taking the lead. Why?

Is it hype, is it real? What's going on? That's what we're going to try to understand today: why Vite has taken the lead.

My name is Estéban Soubiran, I'm a builder and software engineer at Takima, and I have a little confession to make: I'm addicted to front-end development. I discovered Vite a few years ago, and I wanted to spend 45 minutes sharing a bit of all that with you.

Something new this year: I'm going to give you complete control over the talk. Well, when I say complete control, not over everything, just the really important things. You'll be able to choose the theme of this talk.

Let's get started. I'll let you scan this QR code, which will take you to a page where you can do lots of things, click around, and in particular choose the theme. As for what comes next, including questions, we'll get to that as we go.

As promised: what's a bundler? Since there's no Internet, this might not work very well, but that's fine, we'll pretend.

We're used to starting our applications with an executable. That executable is produced by a compiler. On the web, it's exactly the same: we have a bundler that produces a bundle, which lets us start our web application in our browser.

You can really think of the bundler as a compiler and the bundle as the web's executable. That's all great, but we still don't know what Vite is.

It's 2026, so I feel like asking AI what Vite is. I'll ask it: "I'm new to web development. What is Vite and how does it work?"

We ask it, it does a little research on the Internet, thinks about it, and then gives us far too much text. I only have 45 minutes, and I want to give you a condensed version of all that.

So what is Vite? It's a web server that receives requests and sends responses. It's based on ECMAScript modules, the latest specification that now works in the browser.

It lets you transform files on demand; we'll look more closely at what that means and how it works in practice. Most importantly, it does this with plugins, which is great, because it means we can make it do whatever we want.

That said, it's still not very visual. That tells us what Vite is, but I also like understanding things with little diagrams and drawings. So let's do that together.

On one side, we'll put the browser at localhost:5173. On the other side, we'll have our file system, which here contains a fairly standard Vite Vue template.

For example, our main.ts is a TS file that creates the Vue application. In App.vue, a simple component displays "Hello World". Nothing extraordinary, it's the basic template.

And between the two, Vite comes in. There will be HTTP requests between our browser and Vite, since, as we've seen, Vite is a web server. Vite, in the middle, reads our file system to retrieve the files and send them back to the browser.

To really understand what's happening, we can go into our browser and look at the different requests going through. There are several, and we're going to look at them all.

In the first request, the browser simply asks for the initial page and Vite sends back index.html. Here is the response the browser receives, and here is the original file.

We can see that this HTML file requests a main.ts source. We retrieve it next. Looking inside, we do indeed have our main.ts, and we can see it's going to retrieve style.css and App.vue.

We can look at style.css, and when we open it, it's not CSS: our browser is clearly receiving JavaScript. Our source file really is CSS, and if we look a bit more closely, we can find it right here.

Next, we load Vue as a dependency, and then App.vue. Once again, the browser isn't receiving Vue, but a big chunk of something that looks more like JavaScript. Yet our original file, App.vue, really was a Vue file.

That's fine, we'll come back to it a little later. The nice thing is that we've understood where Vite sits and how it interacts with both your browser and the file system.

Now that we've seen all that, we can ask: why has Vite taken the lead, and why is it so universally popular? Because it's based on native ESM rather than bundling.

That means when you start Vite, it starts in a few tens or hundreds of milliseconds, compared with Webpack, which has to bundle your entire application.

Then there's the dev server's performance. That's partly because we're bundleless, so there's no need to bundle and the server starts immediately, but also because HMR, Hot Module Replacement, is extremely fast. All of that has helped Vite establish itself today.

We have on-demand transformation: my browser asks for a file, Vite transforms it and sends it back. We saw that with style.css and App.vue, and we're going to explore it in more detail.

Configuration is also incredibly simple. If you've ever had to configure Webpack, it's a nightmare, nobody wants to do it. With Vite, it's much, much easier.

Then there's its alignment with the ecosystem, since it's based on the Rollup API. That means when Vite came out, all the Rollup modules were already compatible, and everyone who already knew how to develop Rollup modules could do it. For learning, the whole Rollup ecosystem was already there.

All of that is why Vite has taken the lead today. Now, to dig a little deeper into Vite, I suggest we go through a few definitions together so everything is clear.

What we call an ECMAScript module is a JavaScript file that uses imports and exports. It can be main.ts or App.vue: all of those are ECMAScript modules. It's really a JavaScript file.

What we call a module identifier is what comes after from. "import something from", and what comes after from is the name of a module. That module may or may not be a file; we'll come back to that.

Then there's the notion of a hook: all the functions that let you tap into Vite's lifecycle and act on its entire pipeline. It's really a function that takes something as input and returns something transformed.

Then there's the notion of a virtual module. We're talking about an ECMAScript module, so it uses imports and exports, but doesn't exist on disk: it's only in memory and generated on demand. We'll reuse these four definitions a little later.

The really interesting point is that Vite can be extended with plugins, and that lets us make it do whatever we want. So much so that Vite itself and all its features are plugins.

We're going to explore one in a moment. If you'd like to choose which one, you can scan the QR code now and pick the one you want us to explore.

For example, all the HTML handling, with its entry point and the asset handling that goes with it, is managed by a plugin. JSX, which Vite supports natively, is also handled by a plugin.

CSS and everything that goes with it, including modules, HMR, and preprocessors, is also handled by a Vite module. Static assets, JSON, glob imports, dynamic imports: all of that is also handled by Vite through plugins. It's native to Vite, but through plugins.

All the WebAssembly and Web Worker handling is the same: plugins. In fact, if you strip all that out of Vite, it's just a web server.

The whole plugin API is great because it's used by the developers who develop Vite themselves. And we can use it too.

What you want us to look at... Never mind, there's no Internet. It's CSS, my favorite.

Here we're importing style.css. You can't actually do that: in JavaScript, you can't import CSS, it doesn't work. But there's something interesting: your browser doesn't care about the extension.

We see .css, but your browser doesn't care: it loads it, and if it's JavaScript, it's happy. That means we're loading JavaScript.

The best way to find out is to go into our browser's inspector and look at the different requests the browser makes to Vite. We'll load index.html, which contains main.ts, just as before. Inside main.ts, we'll have style.css.

As you saw a little earlier, style.css isn't CSS, it's JavaScript. That's good for us, and especially for our browser, because that's the only thing it understands.

That still raises a question: where does this thing come from? That's what we're going to explore next.

So between our browser and our file system, we have a system that transforms style.css into something else, JavaScript in this case, so the browser can understand it. It's Vite's plugin that makes that possible.

What should we take away from this first section on Vite? Vite is a web server for local development on our machine, handling requests that can be transformed on demand.

It's also a production bundler: it transforms our code so we can then deploy it on production machines. And it's a whole plugin system that lets us extend its features and make it do whatever we want.

Speaking of making it do whatever we want, the best thing is to look together at what a plugin actually is. A plugin is a function that returns an object, which we give a little name. Here, we'll call it my-plugin.

Then we have three main hooks: resolveId, load, and transform. From there, you've got your plugin. It's no more complicated than that.

But at this point, it doesn't do much; in fact, it does nothing at all. Our plugin is useless, so we're going to dive into each hook to understand what they're for.

The first hook is resolveId. It lets us go from a module's identifier to its file. In this example, we check whether it ends in .vue and return the ID without making any major changes.

At first glance, that seems a little pointless, but we'll see why it's useful in some examples later. Just remember that we're resolving the ID: what we call the ID is the module identifier we saw earlier in the definitions. Then we process it, usually just returning it, or doing nothing.

Next we have load, which goes from a module's identifier to its contents. The simplest example: we receive the identifier, here a HelloWorld.vue component, read the file from disk, and return its contents directly.

Another very interesting example that's entirely possible is to do a fetch. We take the identifier and do a fetch to retrieve a remote resource.

The third case, which is perfectly valid, is simply to return a string. Ultimately, when we read a file, we get its entire contents as a string and return it. We can do exactly the same thing here.

Finally, the last hook is transform. It receives both the code, or the file contents we retrieved just before with load, and its identifier, and then transforms it, changes things. The simplest case is replacing foo with bar: very easy.

A slightly more complex case: if the file ID ends in .vue, meaning we're in a Vue file, we transform it to send JavaScript back to the browser, since the browser doesn't understand Vue files. With these three hooks, we can make any plugin we want.

That still raises a question: how does Vite handle having multiple plugins? We have load, which loads content, then transform. What happens if several plugins want to do the same thing?

I suggest we step into a nice pipeline. We're really inside Vite: at the very top, requests coming from the browser, at the very bottom, responses sent back to the browser, and between the two, Vite's pipeline.

We're going to look at these three hooks, resolveId, load, and transform, and see what happens for each one. For each, we'll look at the input and the output, then move on to the next hook, since that's the order they're called in. We have two plugins in our system: vue-plugin and custom-plugin.

I'm a little request loading A.vue. I arrive at resolveId and enter the first plugin, vue-plugin. In vue-plugin, my input is A.vue and my output is also A.vue: resolveId returns the identifier directly.

That has a consequence: because vue-plugin has said "this is the identifier", Vite skips all the other plugins. So we skip custom-plugin completely; it does nothing.

We continue with our resolved ID, A.vue, and arrive at load. We enter vue-plugin, with A.vue as input, and as output, we load a file from disk and retrieve our Vue template. Then we skip custom-plugin again, since we've already loaded some content.

Then we arrive at transform with both our template and our module identifier. In vue-plugin, we take our template and transform it into JavaScript so the browser can understand it.

Then custom-plugin, for once, isn't skipped: it has the opportunity to work on the JavaScript modified by vue-plugin and transform it in turn if it wants to perform other operations. We reach the end, and that whole response is sent to the browser, as we saw earlier with style.css.

All of that is great because it helps us understand how the different plugins interact with each other. But when you're in your own project, it's sometimes useful to know what it actually looks like, because everything I've shown you is nice, but it's only on my slide.

There's a plugin called vite-plugin-inspect, which you can install in any of your Vite projects. It works in development and lets you look at exactly what's happening.

If we search for a Vue file, for example, and take AI.vue here, we get the whole stack we saw, presented a little differently, but it's the same idea as the previous slide. We have load, which loads the file: here's the before and here's the after. It loads the file from disk, then transformations happen, in particular here, where we go from the Vue file to the transformed JavaScript file.

You can do exactly the same thing for CSS. Here we load the file from disk, then transform it with a Vite plugin. We find our JavaScript from earlier again.

I encourage you to install this plugin at least once to see what it does and look inside your plugins. When you start having lots of plugins doing lots of things, you sometimes get lost and no longer know what's doing what: this is incredibly useful. It's one of the tools that helped me understand how Vite works in depth.

Now that we've seen all that, we're going to look at some other hooks. We've seen hooks that transform the entire request-response pipeline, but there are others.

We have the config hook, which lets you change the configuration before it's resolved. Here, for example, we'll change root to src.

We also have configResolved, which lets you retrieve the resolved configuration to use it in other parts of the plugin, particularly if you want to reuse config.root elsewhere.

We have buildStart and buildEnd, which let us work on the project before and after Vite, respectively. For example, if you need to generate things before Vite starts by scanning a directory, or generate a sitemap at the end of building a project, you can do it with buildEnd. There are plenty of other hooks like these, but these are the most important ones.

What does all of this look like in practice? We've seen lots of things: how Vite works, how it established itself, its different pipeline hooks, and hooks for configuring Vite. We have all our Lego pieces, but we don't have the instructions yet; we don't quite know how to put them together.

I suggest we spend the next 5 to 10 minutes building two plugins together. The first is Simple Transform Plugin, which simply transforms a file's contents before they're displayed in the browser.

We'll return to our earlier visualization, with our browser on one side, our file system on the other, and Vite in the middle. In our file system, we have main.ts, containing a buildTime variable with the string __BUILD_TIME__, and we're simply going to display it in our innerHTML.

There's not much in index.html, just the loading of main.ts. What we're interested in is building the plugin that replaces the __BUILD_TIME__ value with the actual time the file passed through Vite.

Looking at the logs of what we want, we retrieve index.html with our normal main.ts, no surprises. In our browser, though, we can see a time, a duration: the variable has been replaced here. The whole question is how to get from one to the other.

We get from one to the other with a Vite plugin. It's a function that returns an object, which we give a little name, because we like naming things in Vite.

Then we can simply use the transform hook, which receives the main.ts file here and lets us make changes. As you can see, we simply replace our __BUILD_TIME__ with a new date. By going through Vite, we modify the file, just like that.

The second is External Markdown Loader. The idea is to have a remote Markdown file, somewhere on a server, and display it as HTML in our browser.

Returning to our visualization, we still have our browser and Vite in the middle. No surprises in index.html, we're still loading main.ts. In main.ts, we retrieve daily-news.md, take whatever we can import, and put it in innerHTML.

There's one odd thing: daily-news.md doesn't exist in our file system. We're going to have to create something. In any case, that's our starting point and what we want.

If we look at the logs, we want to load daily-news.md. No changes have been made to main.ts. But as I said earlier, the browser sees an import and imports it: whatever the extension, it tries to load it.

So it tries to load daily-news.md, and succeeds. To our great surprise, it finds not Markdown inside, but HTML with an export default. That's the value we retrieve and can inject into innerHTML.

Now that we understand what we want to do, how do we do it? We make a Vite plugin: that familiar function that returns an object with a little name, which we'll call external-markdown.

We're going to use two methods. The first, load, lets us check whether the module ID ends in .md. If it doesn't, we don't need it; we don't want to touch main.ts.

If it does end in .md, however, we retrieve the file's contents from a remote URL. We do a fetch, retrieve its text, and send it to the next step.

Which step? transform, where, once again, we check whether the identifier ends in .md. If it does, we render that code with markdown-it and export it. We get exactly the file we had earlier.

With this nice plugin, we can import a .md file, transform it into HTML, and load it in our page. Awesome, we've seen lots of things and concrete examples.

What should we remember about these Vite plugins? Our plugin is a function that returns an object, and that object must at least have a name. That's the minimum Vite requires: it doesn't do much, but at least it's named.

Then, in a Vite plugin, we mainly work with three hooks: resolveId, load, and transform. If there are any to remember, it's those three, which let us act on the entire file transformation pipeline.

We also have hooks for managing Vite's lifecycle, such as config, configResolved, buildStart, buildEnd, and closeBundle. All of that gives us as much control over Vite as possible, so we can really do whatever we want with it.

Looking again at what it actually looks like, there's our function returning an object with a little name and our resolveId, load, and transform hooks. Lovely.

Now there's something we need to talk about. We do know how to build plugins, which is great and very useful, but there's an incredibly important concept in Vite that's used absolutely everywhere. We've already seen it, but don't necessarily notice it or know about it: virtualization.

Looking back at what we just saw, daily-news.md, for example, is a virtual module. It doesn't exist on disk, yet Vite manages to load it.

Returning to our visualization, we see a main.ts in our file system where we import virtual:my-module. As I said, the browser is going to import it no matter what.

That name doesn't appear in our file system, and there's no module called virtual:my-module in our package.json either. If it doesn't exist, that means it's virtual, it's somewhere else.

In the HTTP logs, however, we can see that in main.ts a small prefix has been added before the name, /@id/__x00__. It really is our module, and it can be retrieved and loaded, with valid JavaScript inside. That's a virtual module.

Making one is very simple: start by making a plugin. It's still that function that returns an object with its little name, and inside it, we start by using resolveId.

There it finally is, resolveId, and we're finally going to understand what it's for. We check whether the module ID passed as a parameter is the ID we're looking for. We're looking for virtual:my-module, and if it matches, we return that identifier prefixed with a backslash zero, \0.

The backslash zero is simply a Rollup convention that lets other plugins know, when they see it, that this module is virtual. They may or may not need to process it depending on what they do, but it lets them categorize it quickly.

Next, we call load. If the identifier equals our resolved identifier, we simply return a string of valid JavaScript. We get exactly what we saw in our browser: making a virtual module is no more complicated than that.

But it's still very tedious when you have lots of them to make. So there's a plugin called vite-plugin-virtual that does exactly that, simply with a key-value dictionary.

We install the plugin in our project, then inside it, with an object, a key, and a value that can be a function, we can have virtual information in our project.

Here, for example, with the virtual:git:commit import, we can run a function that runs a process to retrieve the latest commit. So you can access the latest commit in your project to expose it, for example, when your users send you an error message, a bug report, or something like that. You can very easily get the latest commit using a virtual module.

You can also retrieve data from an API. If you have a static site and don't want it to make a request every time it loads on your client's side, you'd rather move that to build time instead of runtime.

You can do that with a virtual module: here, with virtual:api:data, you make a request to an API, retrieve the JSON, and stringify it into a regular JavaScript module. Then, if you want to display a list, for example of all your blog posts, that's entirely possible. That way, there's only one API call at build time, and as a side benefit, you can also hide your API.

You might think this system is incredibly niche and nobody ever uses it. In fact, it's used a lot: in Vue's router, in VitePress for loading virtual data, and also for icons, to have virtual icons and access more than 200000 icons without having to bundle all of them in your project. It's also used for information, as we saw just before.

Since you seem really enthusiastic, we'll do Vue Router. It's the best.

In Vue Router, we create a Vue application. Then we create a router with Vue Router, where we call createRouter and add a history. The part we're interested in here is loading the routes.

We can see an import from vue-router/auto-routes, and then we put those routes directly in our router. In fact, the auto-routes import doesn't exist: it's a virtual import.

Behind the scenes, a Vite plugin resolves that name, exactly as we saw earlier. It's a plugin that virtualizes modules.

When it sees that identifier, it reads the whole directory containing all the .vue pages. It generates the routes, exposes them, and puts them directly into the router. That gives you a router based on the file system instead of having to configure it manually yourself.

In terms of DX, it's pretty magical. Ultimately, it looks magical, but it's just a virtual module that you could rewrite yourself fairly easily.

What should we remember about all this virtualization? It's used absolutely everywhere, but most importantly, Vite can respond to requests for modules that don't exist on disk. That lets you do lots of things.

To create these modules, the hooks we use are resolveId and load, which we saw at the beginning. Then we can use transform for transformations. But to create one, it's resolveId and load.

Lots of plugins use this for dynamic data injection, on-the-fly code generation, and all kinds of other data analysis and retrieval. In practice, this is really the template to remember: resolve the ID with resolveId and load the file with load.

But some people said: "Vite is great, but it's only great for front-end development. We could actually do lots of other things." With Vite, you can do far more than your front end with Vue or React.

You have HMR, which lets you replace files on the fly while keeping state. You have a whole middleware system that lets you add pages through plugins.

For example, what we saw earlier with vite-plugin-inspect for visualizing the pipeline exposes a new route through middleware.

You can also use it as a command runner: when Vite starts, synchronize the startup of lots of processes so everything starts at the same time. You can do interprocess communication, macros, and transform source code ahead of time at build time, just as you would in C.

Then some people said: "Vite is nice for the front end, but I actually want to make a server, to use it for full-stack development." So people are extending Vite through backend [inaudible].

If you'd like, we can look at middleware, it's more interesting. Here, we have a new hook, configureServer, which receives Vite's server, since, as we've seen, Vite is just a web server, nothing more.

We can attach new middleware to that web server. It's the Node interface here; there's nothing complicated about it.

We'll check whether the URL, for example, equals /hello. If it does, we'll return [inaudible]. If the URL doesn't match, we simply call next to pass on to the next middleware and let Vite run its whole pipeline.

That lets you have fake APIs in development, for example, dedicated solely to development, without necessarily needing the backend to be ready yet.

As I was saying earlier with [inaudible], it also lets you load a directory when you receive a particular URL. Here, with [inaudible], we can take files directly from the file system and send them back. You can create an app within your app, put it in a package, and let your whole team use it.

The takeaway from the whole talk, if you had just one image to keep in mind, is that your browser loads requests: .css files, .vue files, whatever you want. It loads everything, even virtual modules.

In Vite, there are three hooks to remember: resolveId, load, and transform, which let you act on the pipeline. Within that, you have Vite plugins to add features, since everything in Vite is a plugin. You can generate modules with those virtual modules, and then you have lots of things around the pipeline: middleware, adding a backend, and Vite's lifecycle hooks.

Vite is a pipeline between your files and your browser, and for every request, you have the option to transform it. You don't have to, but you can.

You can create plugins that generate modules that don't exist, those virtual modules for handling routes, as we saw with Vue Router, but also icons and other information such as your project's version or latest commit.

Finally, everything can be extended through a plugin. Something that doesn't exist in Vite can exist in a plugin without any problem. That's our little plugin, with, for example, handleHotUpdate, which we haven't seen but which I encourage you to explore.

With everything we've seen, you pretty much have everything you need to create your first plugins. What we're going to see now is a little more advanced, but very useful to keep in mind when you need it.

Plugins execute in the order they were registered. Here, vue-plugin runs first, then custom-plugin, then another-plugin.

You can control that order using the enforce keyword, with post or pre. Here, for example, another-plugin runs first, then vue-plugin, then custom-plugin because it's set to post.

It doesn't matter here because we could have reordered them, but it matters when you have lots of plugins exposing plugins, since a plugin can expose plugins. When you need to reorder them, you can use this.

There are only three groups: pre, nothing, and post, but that's more than enough for everything we need. The most concrete example is the Vue plugin: it transforms your Vue file into JavaScript. You may want to modify the Vue file before it's transformed into JavaScript, otherwise it's quite complicated to transform.

The second thing, with the arrival of [inaudible]: since you now have a transition into JavaScript, doing this check means going into JavaScript. You have an [inaudible] because of the data transfer.

What's now being requested is simply regex filters that can be retrieved, passed along, and used by [inaudible] to avoid transferring data between [inaudible] and JavaScript.

Awesome. In 45 minutes, you've discovered everything you need to make your first Vite plugin. Thank you everyone, that was Estéban Soubiran.

I'll leave you with two QR codes. The first is for giving feedback. The second is because the talk was very theoretical, not necessarily very hands-on.

So I'm offering you 45 minutes of content where we create plugins together, step by step, little by little, through several videos. Scan the QR code, enter your email address, and you'll get the videos. Thank you.
