---
lang: en
htmlAttrs:
  lang: en
  dir: ltr
fonts:
  sans: DM Sans
  serif: Noto Serif
  mono: Consolas
themeConfig:
  primary: "#6C1EB9"
codeCopy: false
transition: fade-out
theme: slidev-theme-personal
title: "Under the hood of an LLM"
info: "See where an LLM's parameters live, how attention and MLP layers process context, and how inference, KV caching and sampling produce the next token."
titleTemplate: "%s · AI for Everyone - Estéban Soubiran"
author: Estéban Soubiran
keywords: ai,llm,transformer,attention,inference,sampling
event: AI for Everyone
name: Under the hood of an LLM
group: Introduction
ready: false
status: Skeleton from issue 151. Visuals and speaker notes to develop.
---

# Under the hood of an LLM

<!--
Source: https://github.com/Barbapapazes/talks/issues/151
Direct follow-up to LLM fundamentals. Do not repeat its introduction.
Keep the same running example: The capital of France is

Preparation TODOs:
- Replace the draft package date with the confirmed session date.
- Develop progressive visuals, then write the delivery notes.
- Label all invented scores, probabilities and attention values as illustrative.
- Reuse or extend TextToVectors, TransformerProbabilities and NextTokenSelection
  from ../../llm-fundamentals/src/components rather than copying their implementations.
- Keep training, agents, MCP and provider comparisons out of this episode.

Timing: the issue's individual allocations total 16 minutes, excluding this cover
and the closing slide. Target 15 minutes, including transitions. The Q/K/V and
sampling sections are the first places to trim. Run npm run update:timing
ai-for-everyone/under-the-hood-of-an-llm once the delivery notes are written.
-->

---
name: Remember our model?
group: Introduction
ready: true
clicks: 1
---

<ModelParameters :trained="$clicks >= 1" class="absolute left-1/2 top-1/2 w-200px -translate-1/2" />

<!--
Remember this grid from LLM fundamentals? Each small square stands for a numerical parameter, not a neuron.
[click] Training adjusts these parameters. The animation recalls that change.
Once trained, the parameters stay fixed during ordinary inference.
The grid is illustrative. A real model has billions of these numbers.
Let's look inside and see where they are and how they are used.

poids qu'on fait bouger pendant l'entrainement
-->

---
name: Where are the billions of parameters?
group: Parameters
layout: image
img: https://images.unsplash.com/photo-1575573560187-ea323357d550?q=80&w=2340&auto=format&fit=crop
transition: slide-up
ready: true
---

<ParameterLocations />

<!--
Where are those billions of learned numbers?
These four locations give us a map: embeddings, attention projections,
MLP layers, and output projection.
These are locations in the model, not four consecutive steps.
Let's look at each one.
-->

---
name: 'Where are the billions of parameters? Embeddings'
group: Parameters
transition: slide-up
ready: true
clicks: 2
---

# Embeddings

<div class="absolute inset-x-14 top-1/2 -translate-y-1/2 flex justify-center">
  <EmbeddingParameters />
</div>

<!--
These slides locate learned parameters, not four consecutive steps.
Weights are fixed during ordinary inference. Activations depend on the input.
A token ID selects a row from the embedding table. Every number in that table is a learned parameter.
The selected vector is the token's initial representation, before context-dependent transformations.

[click] Select the row for token ID 42.
[click] Copy that row into the token's embedding vector.
-->

---
name: 'Where are the billions of parameters? Attention projections'
group: Parameters
transition: slide-up
ready: true
clicks: 2
---

# Attention projections

<div class="absolute inset-x-14 top-1/2 -translate-y-1/2 flex justify-center">
  <AttentionProjectionParameters />
</div>

<!--
These slides locate learned parameters, not four consecutive steps.
Weights are fixed during ordinary inference. Activations depend on the input.
The current representation passes through learned WQ, WK and WV matrices to produce Q, K and V.
The matrices contain parameters. Q, K and V are input-dependent activations.
This diagram shows projections, not attention comparisons or the weighted combination of values.
Attention also normally has a learned output projection, omitted here.

[click] Reveal the three learned projection matrices.
[click] Produce the input-dependent Q, K and V vectors.
-->

---
name: 'Where are the billions of parameters? MLP layers'
group: Parameters
transition: slide-up
ready: true
clicks: 3
---

# MLP layers

<div class="absolute inset-x-14 top-1/2 -translate-y-1/2 flex justify-center">
  <MlpParameters />
</div>

<!--
These slides locate learned parameters, not four consecutive steps.
Weights are fixed during ordinary inference. Activations depend on the input.
Learned projections expand each position's representation and project it back after a nonlinear activation.
The same weights are applied at each position. Connections represent weights, circles represent activations.
This is a simplified MLP. Gated variants and mixture-of-experts architectures differ.

[click] Expand the representation through the first learned projection.
[click] Apply a nonlinear activation. Here, negative values are suppressed as a simplified ReLU example.
[click] Project back to the original size through the second learned projection.
-->

---
name: 'Where are the billions of parameters? Output projection'
group: Parameters
ready: true
clicks: 2
---

# Output projection

<div class="absolute inset-x-14 top-1/2 -translate-y-1/2 flex justify-center">
  <VocabularyProjectionParameters />
</div>

<!--
These slides locate learned parameters, not four consecutive steps.
Weights are fixed during ordinary inference. Activations depend on the input.
Final normalization adjusts the representation before the learned vocabulary projection produces logits.
Softmax converts logits into probabilities. It has no learned parameters.
Final normalization typically has learned scale parameters. It is distinct from softmax.
The vocabulary projection may share weights with the embedding table.
All numbers are illustrative. Real scores cover the entire vocabulary.

[click] Apply the vocabulary weights to produce logits.
[click] Softmax converts the logits into probabilities. Others groups the remaining vocabulary.
-->

---
name: Back inside the Transformer
group: Parameters
ready: true
clicks: 4
---

<script setup>
import TransformerProbabilities from '../../llm-fundamentals/src/components/TransformerProbabilities.vue'
</script>

# Back inside the Transformer

<TransformerProbabilities />

<!--
We have located the learned parameters. Let's put them back into the picture
from LLM fundamentals, using the same example: The capital of France is.

[click] The token representations go into the Transformer.
[click] Attention lets each position combine information from the context it can access.
The highlighted links show information flowing into the last position.
[click] The MLP transforms each position's representation using the same learned weights.
[click] Attention, then MLP, again through successive layers.
The changing vector colours are illustrative, not values from a real model.
Normalization and residual connections are omitted in this overview.

We have talked about neural networks and neurons. But where are those neurons
inside this box? Let's look inside one of these MLPs.
-->

---
name: Where are the neurons?
group: Parameters
ready: true
---

<div class="absolute inset-x-14 top-1/2 -translate-y-1/2 flex justify-center">
  <NeuronNetwork />
</div>

<!--
We have located the parameters. Where do neurons fit into that picture?
Think back to the MLP. For each token position, it takes a representation,
expands it into a wider hidden layer, applies a nonlinear activation, then
projects back to the original size. The input and output have the same width.
The four, eight and four circles are illustrative dimensions, not real model sizes.
This is a view inside one simplified MLP, not a diagram of successive Transformer blocks.

The hidden units are what we usually call neurons here. Each one receives
several input values. The highlighted connections are its incoming weights;
the purple circle represents its activation. One weight is not one neuron.
The input and output circles represent coordinates of the token representation.
The same MLP weights are applied independently at each token position.

This neuron picture is especially useful for the MLPs in Transformer blocks.
It does not describe every operation in an LLM, and parameters also exist in
embeddings and attention projections. Modern MLPs often use gated activations
such as SwiGLU, so this is a simplified picture, not a universal architecture.
Knowledge can be distributed across many units, rather than stored in a single neuron.
-->

---
name: What is a neuron?
group: Parameters
layout: center-card
img: https://images.unsplash.com/photo-1575573560187-ea323357d550?q=80&w=2340&auto=format&fit=crop
ready: true
---

$$
y = \sigma\left(\sum_i w_i x_i + b\right)
$$

<!--
We have been drawing neurons. Here is the computation behind one of them.
Multiply each input x_i by its weight w_i, add those products and a bias b,
then apply a nonlinear activation function sigma to get the output y.
Sigma here means an activation function, not necessarily the sigmoid function.
Some models omit the bias, and gated MLPs use a more elaborate computation.

The weights and any bias are learned parameters, fixed during ordinary inference.
The inputs and the resulting activation change with the token and its context.
In practice, the model computes many such units together using matrix operations.
-->

---
name: Dense vs mixture of experts
group: Parameters
ready: true
clicks: 1
---

<div class="absolute inset-x-14 top-23 flex justify-center">
  <DenseVsMoe />
</div>

<!--
Start on the left. In a dense Transformer, every token goes through the same MLP
at a given layer. All its weights participate in that computation. Purple marks
active MLP parameters, not every parameter in the model.
Dense models are simpler to train and deploy. A smaller dense model can be a good
fit when memory is limited or when predictable latency and simpler infrastructure
matter more than adding capacity.

[click] On the right, mixture of experts replaces the MLP in some layers with
several expert MLPs and a learned router. For each token, the router selects a
small subset. Here it picks E1 and E3, then combines their outputs using routing
weights. Two out of four is an illustration, not a rule for all MoE models.
The next token may use different experts. Experts learn different patterns, but
we should not assume one is a maths expert and another is a language expert.

Why use MoE? It can provide more total parameter capacity without running every
expert for each token. That can reduce computation compared with a dense model
of similar total size. It does not guarantee better quality or lower latency.
All expert weights still need to be stored and accessible. Routing, balancing
the load and moving data between devices add complexity and overhead.
So MoE is useful when we want more capacity at a manageable compute cost and
have infrastructure that can handle the memory and communication requirements.

The token boxes stand for token representations. This is a simplified view of
one block, not the whole model. Attention remains active in both diagrams;
normalization and residual paths are omitted. Total parameters and active
parameters per token are different numbers.
Transition: how does a token use information from its context?
-->

---
name: What does attention do?
group: Transformer
ready: false
---

# What does attention do?

> The capital of France is

Each position combines information from the positions it can access.

The representation changes with the context.

<!--
Target in issue: 1 minute.
TODO visual: select "is", reveal links to earlier tokens and itself, and show
future positions as masked. Mark the links as illustrative, not measured attention.
Initial embeddings alone do not capture the full context. Position information
also matters, through mechanisms such as RoPE depending on the architecture.
Causal attention cannot look at future positions.
-->

---
name: Query, key, value
group: Transformer
ready: false
---

# Query, key, value

$$
Q = XW_Q,\quad K = XW_K,\quad V = XW_V
$$

$$
\operatorname{Attention}(Q,K,V)
= \operatorname{softmax}\left(\frac{QK^\top}{\sqrt{d_k}} + M\right)V
$$

Compare queries and keys. Combine values.

<!--
Target in issue: 2 minutes. Candidate for a shorter preset animation.
TODO priority visual: input representations enter learned Q/K/V projections;
compare one query to accessible keys; scale scores; apply the causal mask;
softmax; then form the weighted sum of values. Label all example values illustrative.
Connect W_Q, W_K and W_V to the weight matrices on the opening slide.
Distinguish learned model weights from input-dependent attention coefficients.
Briefly show multiple heads. A query is a vector, not a natural-language question.
Attention coefficients are not a complete or reliable explanation of a decision.
-->

---
name: MLPs and successive layers
group: Transformer
ready: false
---

# MLPs and successive layers

Attention combines information **across positions**.

The MLP transforms each position **with shared weights**.

Repeat the block to update the representations.

<!--
Target in issue: 1 minute.
TODO visual: use a consistent pre-norm block: norm → attention → residual add,
then norm → MLP → residual add. Zoom out to show repeated blocks.
Show expansion → nonlinear activation → projection back for a simple MLP.
Mention gated variants such as SwiGLU without presenting this as universal.
Residual connections and normalization help stabilize computation and training.
-->

---
name: Prefill vs decoding
group: Inference
ready: false
---

# Prefill vs decoding

**Prefill** processes the prompt's positions in parallel, with a causal mask.

**Decoding** generates the continuation one token at a time.

> The capital of France is → Paris → . → end

<!--
Target in issue: 1 minute 30 seconds.
TODO visual: a blue prompt-prefill phase, followed by green decoding steps on a
timeline. Reuse the established prompt and illustrative continuation.
Prefill prepares representations and historical K/V. The last prompt position
produces the scores used to select the first output token.
Subsequent decoding steps process the newly selected token using cached context.
Parallel prompt processing does not mean generating dependent output tokens at once.
Time to first token also includes queueing, network transfers and other overhead.
Token boundaries and the continuation here are illustrative.
-->

---
name: The KV cache
group: Inference
ready: false
---

# The KV cache

Keep previous keys and values. Reuse them at the next decoding step.

Less repeated computation, more memory.

| Model weights | KV cache |
| --- | --- |
| Learned parameters | Request-specific activations |
| Fixed during ordinary inference | Grows as the sequence grows |

<!--
Target in issue: 1 minute 30 seconds.
TODO visual: persistent per-layer K/V grids. Add one column for each new token;
keep old columns visible instead of recomputing them.
Cached K/V are not the learned W_K/W_V matrices that produced them.
Memory depends on sequence length, layers, KV heads and numeric precision.
Mention MQA/GQA only if useful. Avoid implying that caching removes the cost
of attending to previous positions.
-->

---
name: Why do some responses take longer?
group: Inference
ready: false
---

# Why do some responses take longer?

- Time to first token
- Output tokens per second
- Number of generated tokens, including reasoning tokens

Longer context and more generation steps can mean more work.

<!--
Target in issue: 1 minute.
TODO visual: two timelines comparing a short answer with a longer reasoning
sequence. Separate prefill from decoding and mark when visible output starts.
Some models generate reasoning tokens that are not shown directly to the user.
Latency also depends on infrastructure and load. Do not promise that MoE is
always faster. Leave benchmarks, provider pricing and detailed costs for another talk.
-->

---
name: From logits to probabilities
group: Next-token selection
ready: false
---

# From logits to probabilities

Final representation → vocabulary projection → one logit per candidate token.

$$
P_i = \frac{\exp(z_i)}{\sum_j \exp(z_j)}
$$

A logit is a score. Softmax turns scores into probabilities that sum to 1.

<!--
Target in issue: 1 minute.
TODO visual: extend TransformerProbabilities to expose illustrative logits before
showing probability bars for Paris, Lyon, Berlin and other candidates.
Keep "The capital of France is" visible. Label the distribution as illustrative.
The vocabulary softmax selects among token candidates. The attention softmax
on the Q/K/V slide instead weights accessible positions. Same math, different use.
-->

---
name: Temperature, top-k and top-p
group: Next-token selection
ready: true
clicks: 3
---

# Temperature, top-k and top-p

<div class="absolute inset-x-14 top-25 flex justify-center">
  <SamplingControls />
</div>

<!--
Each panel starts with the same illustrative distribution over a toy vocabulary
of five tokens. These are independent comparisons, not three consecutive steps.
The thin grey bars preserve the starting probabilities for reference.

[click] Temperature rescales logits before softmax. First T = 0.5 makes the
leading candidate more likely, then T = 1.5 spreads probability more evenly.
No candidate is removed. This changes probabilities, not the ranking.
T = 0 conventionally means a special deterministic policy, not division by zero.

[click] Top-k keeps a fixed number of candidates. With k = 3, the last two
are excluded. The remaining probabilities are then renormalized to sum to 100%.

[click] Top-p keeps the smallest ranked set that reaches the probability threshold.
Watch the cumulative probability: 50%, then 75%, then 90%.
At p = 0.8, two candidates are not enough. Include the third, even though this
crosses the threshold. Exclude the rest, then renormalize the retained probabilities.
The cumulative gauge still shows the original mass, not the renormalized total.
Here both filters happen to keep three tokens. Unlike top-k, top-p can keep a
different number when the starting distribution changes.

After filtering, sample from the remaining distribution. Greedy selection instead
picks the highest-probability candidate. These controls do not modify model weights
or guarantee factual accuracy. Available controls and their composition depend
on the API and model.
-->

---
name: What to remember
group: Recap
ready: true
layout: recap
---

<h1 v-click class="mx-auto mb-8 w-full max-w-5xl px-6 text-3xl font-semibold tracking-tight text-balance text-white">What to remember</h1>

<RecapList
  :items="[
    {
      title: 'Fixed weights, changing representations',
      description: 'Attention mixes context. MLPs transform each position.'
    },
    {
      title: 'Process the prompt, then decode token by token',
      description: 'The KV cache saves computation but uses more memory.'
    },
    {
      title: 'Sampling changes selection, not knowledge',
      description: 'Token selection settings do not guarantee correct answers.'
    }
  ]"
/>

<!--
We started with a grid of parameters. Those learned numbers sit in embedding
tables, attention projections, MLPs and the vocabulary projection. During ordinary
inference, they stay fixed. What changes is the data flowing through them.

Attention lets each position use information from the context it can access.
The MLP then transforms each position, and successive layers repeat that work.

Prefill processes the prompt. After that, decoding adds one token at a time.
The KV cache saves previous keys and values so we do not compute them again,
but keeping that history takes memory.

Finally, the model produces token scores. Temperature and filtering affect
which token we select. They do not teach the model new facts or guarantee a
correct answer.

That gives us a basis for the later episode on benchmarks, price and performance.
-->

---
name: Thank you
group: Closing
layout: outro
additionalContentUrl: https://beta.soubiran.dev/newsletter
additionalContentLabel: Get the next episodes
ready: false
---

<!--
TODO: add this session's feedback URL when available. Do not reuse another talk's.
Questions and practice follow the timed presentation.
-->
