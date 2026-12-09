Good evening, everyone. I'm really happy to be here tonight. I've been coming along and taking part for a few months, and I'm really excited to give a talk. Before we start, whose first time is this at Dev With AI?

OK, quite a few people. [inaudible] I'd love for us to take a little photo together.

Awesome. You all look great.

We're going to talk more about the future and try to work out a vision together of what tomorrow's web might look like.

This is an interface you might recognize, because it's documentation. I still read documentation sometimes. And increasingly, I see this bar at the bottom where I can ask it things directly: an agent will search through the documentation and answer me.

I'm going to check the time, because otherwise this will take 40 minutes.

Something else I'm seeing more and more is that when I work in Notion, rather than moving my pages myself, I ask an agent to do it for me. Here, I'm going to ask it to take the pages, sort them, rename them, and stick all of that in a table. It'll start by reading the 12 pages, create a table with topics for each page, rename the pages, and even sort everything for me.

And it goes even further today: when I go to Google, I don't bother scrolling and clicking links anymore. I ask Google questions and, after waiting roughly less than a second, I have an answer.

What we're realizing is that we're increasingly asking the web to do things instead of doing them ourselves. And it goes even further: on my website today, I've developed an MCP, added it as a plugin in ChatGPT, and you can connect to my site.

The video is a bit long, but it's connecting. You can connect in ChatGPT and chat with my website. The agent will answer you directly with links, and if you want to ask for a summary, that's possible too.

You can even ask it plenty of other things, such as finding a specific article you're interested in and quoting lots of information from it. It'll find everything for you. So there's no longer even a need to visit websites.

How does all of this work today? Because what we're interested in is the future, let's first look at how it all works today.

Today, it works with your browser, which is here. If we take the documentation or Notion example, this is how it works: your agent loop runs on a remote server. You have an MCP connected to all of that, or tools directly in the agent loop; it doesn't matter, it's the same idea, and it will be synchronized with your UI.

Broadly speaking, that's how all of this works today.

What we're realizing, and we see it particularly with Google, is that today you can literally type a question and get an answer. That was already increasingly the case, but now it's real: you type a question, you get an answer.

You can also go into Google Maps. There's now an [inaudible] mode: you can type the journey you want to take or the kind of vacation you want, and Google will find it for you. Soon you'll also be able to do that in YouTube, where it'll answer with video clips.

With all these examples, what we're realizing is that on the web, we're increasingly asking the web to act on our behalf, and we're no longer taking action ourselves. Tonight's goal is to develop a vision together of what tomorrow's web will be.

There are essentially two visions that don't conflict, but rather work together, and will exist depending on people's needs and use cases. The first is where you have an agent between you and the web. That's the case with Google, for example.

When you search, you have an agent between you and the web. But it's also the case with the new agents coming out at OpenAI, with Dots, with Muse from Meta, which has just launched in France. You have an agent between you and the web.

The second way of looking at it is to have an agent with us, on our shoulder, as a copilot to help us navigate the web.

These two visions are really important to keep in mind and, above all, they don't conflict. They're being built together, and in doing so, they bring out a kind of balance between two things: reach and your ability to maintain control.

On the one hand, you want your site to be as visible as possible to the outside world. At the same time, you want control over what the outside world retrieves from your site.

For example, you can have an agent directly inside your site. The issue is that only people who are in the application can use that agent.

You can very well imagine, and this is coming to Chrome in a few months, or even as ChatGPT and Claude can already do through their respective extensions, having an agent more at the browser level, able to communicate across different tabs.

There, as the site owner, you no longer control that. You still have some control because it's in the browser, but not completely. On the other hand, you have a little more reach, because it can reach more people.

We're gradually shifting along. Here, we're more on the copilot side: we have an agent to help us.

Finally, the last point in this picture is having an external assistant. These are more the cases where we, as ChatGPT users, ask for information about a site.

In that case, as site creators, we no longer have any control over how the agent reads the site, what it reads, or what it finds. On the other hand, reach is at its maximum, since we potentially reach every user of the assistant.

The whole goal is how to reconcile the two, to give our site what we want for people who mostly use external assistants, while offering internal agents to the people who actually use our site.

What do we take away from this whole first part? Ultimately, today we're starting to express intentions on the web, and we've broadly stopped clicking, scrolling, and navigating the web the way we have until now.

We have the choice, and we can actually do both, to delegate to agents or collaborate with them. Delegate when we have an agent between us and the web, and collaborate when it's alongside us as we work.

Something else is starting to emerge: the separation of interface and execution, as we see with a remote MCP. We no longer need an interface. Or at least, we have a new interface geared more toward agents than humans.

Now that we've understood all that, we've said quite a bit about agents needing to interact with websites. To interact with a site, you first need to be able to see it.

How does an agent see your website? It essentially has three ways to do it. The first is by taking screenshots.

Basically, you're not happy with that? It's the worst one. It uses the most tokens, takes the longest, and is the least precise.

The second way is to use the DOM. That seems like a good solution: it's structured data containing pretty much all the information we want. When we wrote it as developers, it let us do plenty of things, so it seems pretty good.

But it's not optimal either, and we'll see why in a moment.

The third solution is to use the accessibility tree, which is much more limited and much shorter in terms of information, but contains only what we need. It's used in particular by readers for people with visual impairments or who need another way to access the web. Today, most agents will favor that.

[inaudible] What does an accessibility tree look like? Not like this.

This is the Dev With AI webpage, where, if we search a little and scroll, we'll find various links here: Slack, Meetup, Live, and so on. If we scroll a bit and search, we have the heading here with "the community in the age of AI" and, if we move a little, "developers."

All of that is cool, but you immediately understand why it's a bit of a pain for the agent: there's a lot of information we don't care about at all, especially all the classes. Because the agent doesn't see what it looks like; it just wants the content.

An accessibility tree, the one for the very same page from just before, looks like this. You can see it immediately: it's much easier to read. You can immediately see where the heading is, and all those links from before are right there.

We've seen how an agent can read the web, and now we can ask how it'll take action. Because once it's read our page, it'd be good for it to be able to act.

To do that, it can know where the buttons are, write some custom JavaScript whenever it needs to, and click the buttons itself, like when you write end-to-end tests with Playwright, for example.

Or you can use a new API called the WebMCP API, which lets your applications expose tools. That's its definition. If we look at the definition, it says "structured tools to AI agents."

That should remind you of something, right? It reminds you of the definition of MCPs. WebMCP is like MCP, it's exactly the same, except that instead of being exposed by your server, it's exposed by your website.

The benefit is that an agent needing to act on your site, particularly when it's acting as a copilot, for example, will be able to do so without even needing to read the page. Because it has direct access to the tools to do it.

What does it look like? There are two APIs: the first is declarative. Here, you have the form that lets you submit a talk to Dev With AI, with new attributes in your HTML.

The nice thing is that if your browser isn't compatible, it won't break anything. Here, we see the tool's name, just as in an MCP, and its description. Then the fields are picked up automatically, and you can add parameter descriptions if you need them.

And that's it: it creates a new tool exposed to the AI.

Behind that, in the submit event listener, for example, there are a few new things too. We can find out whether an event comes from an agent and, if so, respond to tell the agent whether it went well.

What's interesting here is that you've added a few attributes to your HTML, reused your existing application logic, and that's it. WebMCP just wraps things that already exist. It's very easy to set up.

You also have a more imperative version, where you register tools using JavaScript. Imagine you're on a marketplace, you have your agent with you, and you're on a page listing lots of items. Your agent can retrieve all the details simply by calling this tool.

It doesn't need to navigate, read the page, or work out what all the information is. It just calls the tool and gets the information. Once again, we can clearly see that this reuses existing business logic.

You could also do it to add items to the cart. Your agent no longer even needs to navigate the site: it adds them, and you have a cart.

With the launch of Muse today in particular, quite a few e-commerce sites, like Leboncoin and Cdiscount, have started integrating. These are exactly the kinds of integrations and APIs that are really useful for them. They allow an agent like Muse, for example, to move much faster.

Except it's behind a flag. You can implement it, but nobody will be able to use it. Still, it's nice to be a little bit in the future.

[inaudible] We'll enable it. Now that it's enabled, we can play with it.

You tell me, "Nobody uses it." Actually, that's not true. ChatGPT lets you play with WebMCP.

Here we're in the ChatGPT application, the completely standard one if you use ChatGPT. We have a work mode, and I simply ask it to go to code.soubiran.dev, a site that lets you create images from code you enter. I asked it to list whether there were any WebMCP tools.

It turns out there are. It found three: one that sets the code in the code editor, one that changes the options at the bottom, and one that downloads the image.

What I did next was ask it to put code directly into this image, change the color a little, the theme, and so on, then capture the image at the end.

[inaudible] Is that fast? It didn't need to read the page. It just called the different tools and did what it needed to do.

If you want to go shopping with an assistant tomorrow, it'll be very happy to find tools rather than having to read the thousands of items on the page. Here, we really see it in assistant mode: there's me, the agent, and the web. We're a trio.

What do we take away from this whole first action section? We need to make our pages understandable to the agent. We were already doing that for accessibility, to make the web more inclusive.

It turns out doing that also lets our agents, which are becoming increasingly dominant users of the web, use our tools. We can also expose actions directly from our site through WebMCP. Finally, we can keep the human in the loop: that's entirely possible, especially for more sensitive actions.

Even on the [inaudible], we can give our agents access to our password managers.

If we return to the diagram we had right at the beginning, we've moved the MCP that was right here into the browser. That doesn't mean everything will migrate like that. It just means the two will coexist and each has its own use cases.

Now we can go even further, because if we look at this diagram again, we can see our language model is on our remote service. That means someone is paying.

Either it's you, through a subscription, or it's the person operating the service. In both cases, paying isn't always pleasant.

Why not run some inference on users' machines? This ties in with the talk last time about ML Kit on Android.

You're going to have a new API in Chrome, which is very far from being standard because they don't all agree. Chrome is pushing very hard, but Firefox is holding back a bit. It's a new API that will let you run inference, LLMs, directly on your machine, directly in Chrome.

Broadly speaking, what that means is it'll look like this: your agent loop will be directly in your browser, your inference engine directly in your browser, and your tools directly in your browser.

Everything will run locally. That means if you run a website, you no longer need to pay. It's also a very good experience for users, who can use your site locally and do whatever they want directly from their machine, without necessarily having to pay a subscription to do it.

Except, once again, it's behind a flag. Nobody has access to it except you, if you enable it in your browser.

There's another point: today, you need really powerful machines. In Chrome, Chrome itself will detect your device category and download the right model.

V3, I've forgotten the name, but V3s, [inaudible] or something like that, broadly speaking. On Intel and AMD, I don't know, but it's from Mac M2 and M3 onward that we start getting Gemma models. [inaudible]

They're as dumb as a box of rocks. But that's not a big deal. We can still have some fun with them, particularly if we have a recent Mac.

What does the API look like? It looks like this: you have a new global object, you start by creating a session, then you prompt it and get text out. It's as simple as that. In three lines, you're done.

We can go a little further: we can use Vercel's AI SDK. This is developed by the Chrome teams. You set browserAI as the model, and it takes care of downloading the model locally and making sure everything is ready.

You can use it to check whether it's compatible with the device, which model will be used, and so on. Then you send a prompt and get your text back.

If you go a little further with the AI SDK, you can create an agent loop in 15 lines, directly in your browser, with local inference. That's really cool. It doesn't have a use case because I'm behind a flag, but it's really cool.

[inaudible] What does it look like in practice? If we go back to our site from earlier, you'll see: the instructions are awful and it struggles a bit to respond. It took me a good hour to get the conversation working properly.

This was already mentioned at the last meetup: when you have too many tools, meaning six or more, it gets lost. When the instructions, particularly the system instructions, are too long, it gets lost too. Too long means 15 lines.

It's very hard to get them working, but you can feel it gradually coming together, and we'll eventually get some very interesting things.

Here, we're in an assistant that runs entirely locally, with tools retrieved through WebMCP. What's more, you can reuse what you'd already done with WebMCP.

We ask it to set up the code. You see, it gives us this response. But it has correctly changed all the options, and at the end we ask it to download the image.

It manages to download the image onto our machine, and all I did was interact with the chat.

What do we take away from all of that, and from these 20 minutes, maybe a little more? Ultimately, the web is learning to act, and we're learning to express our intentions instead of actually navigating the way we have until now. Maybe the browser will no longer be a browser.

We need to start asking whether we can expose skills and capabilities from our sites for agents. We can already see it: ChatGPT already supports WebMCP. Cloudflare, through Browser Run, also lets you use WebMCP.

It's very useful when you're building agents in those ecosystems. You'll also now have to ask where the agent loop runs: on the user's device, on your server, or perhaps even both.

Thank you, everyone. This was Estéban Soubiran. I'm an agent builder at Takima, and I create quite a few projects to do all sorts of things. You have my newsletter, and if you'd like to leave a little feedback, it's right here.

Thank you. I think I went way over time.

Thank you, thank you. Yes, a question.

[inaudible] I found the meetup through ChatGPT. How does it handle authentication? Is it the same as MCP? Because with MCP, there's a lot…

With WebMCP? Yeah. Since it's in your browser, it reuses everything already in your browser. As if you were clicking, but it's an agent.

OK. Third point: about advertising, because a lot of websites only exist thanks to advertising, how will that work now? If you have an answer or an idea, because it's definitely tough for them.

For the slides, it's Slidev, and everything is open source on my GitHub. On advertising, I have absolutely no idea, since even Google is developing a Google interface that could be the future of Google, where it's all chats and all you have is Google Assistant.

For now, there's no advertising in that thing. It's a big question, and I have no idea at all.

[inaudible] Will it really disappear from the ecosystem and be replaced by an AI layer that actually goes and finds the information, like it does in the chat?

For a while, and it was somewhat the vision I had, there was this idea that everything would become a chat. Everything would become a kind of textbox, and every site you landed on would just be a textbox. In practice, that won't be the case, because you have to cater to several categories of people.

Today, getting the average person to connect an MCP is unthinkable. But getting the average person to use the ChatGPT application and tell the agent "use the site," while you, as developers, have put your WebMCP tools on the site, that's much more natural.

Interfaces will evolve, that's certain, but there will still be interfaces other than just textboxes. [inaudible]

We'll see, it's a vision, so we'll see. Any others?

I'm going to ask you about WebMCP: do you think CAPTCHAs will disappear? Take a DataDome CAPTCHA: do you think it'll change things?

It's a funny question because when Dots was introduced, if you're in your Dots, your assistant, there's a little checkbox: "Bypass CAPTCHAs." There you go, we've come full circle, there's no need for CAPTCHAs anymore.

No, it's a real question about CAPTCHAs, and that's precisely why we need this integration layer between the agentic system, which is a user but not really, and websites as we know them. How solutions like DataDome will survive, I don't know.

When you try to automate things in your browser with an agent even running on your own machine, just trying to open a browser, Google detects it immediately and won't let you sign in. With ChatGPT, for example, you get Cloudflare's CAPTCHA on a loop, and you can't do anything at all. It has to use your own session, your browser installed directly on your machine.

It's a good question, but I think the answers lie in WebMCP.

Any other questions?

There was a part where you had to enable WebMCP, I think. It's in Chrome that you can enable it, right?

You search for WebMCP and you can enable it.

[inaudible] Exposing the WebMCP functionality that could be consumed by an agent like ChatGPT, and so on. In that case, what's the local browser for?

If you use the browser in the ChatGPT application, the flag is already enabled and ChatGPT can use what it needs. So the question is what the flag is for?

Yes, in what cases do we enable it or not? Because if we have ChatGPT, we can use WebMCP.

It's just that flags in Chrome allow the Chrome teams to develop features, and us as developers to test them and start setting up what we need on our different sites. Then they'll enable the flag for everyone.

It's also at the local level, we'll really be able to run logic directly with applications without having an agent?

But not only locally: if you enable the flag in your Chrome and go to code.soubiran.dev, what I showed earlier, you'll have WebMCP available and you'll have the assistant available, even though the site is in production. [inaudible]

One last question at the back, and afterward I'll be around with a beer and you can come talk to me.

Hello, thank you very much for the presentation. I wanted to ask you about WebMCP and the accessibility tree. I just wanted to check, and correct me if I'm wrong, but what I understood is that it's WebMCP that allows [inaudible].

[inaudible] Is WebMCP what allows the agent to see it? Does the accessibility tree already exist in its browser?

You go here, state, accessibility, and there you can see the accessibility tree. It's just another way of rendering your DOM.

But it has nothing to do with WebMCP. The reader will read all that text.

There you go, thank you [inaudible]!
