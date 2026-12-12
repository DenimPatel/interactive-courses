---
layout: page
title: "Glossary index"
permalink: /glossary/
section: ""
description: "Every glossary term across the guides in one place, each linking to its defining entry in the series glossary it came from."
kicker: "Look a term up"
subtitle: "Type a term you met — eigenvalue, paged attention, posterior — and matching entries appear, each linking straight to the definition in its series glossary. With JavaScript off, the full grouped list below is the page."
---

{%- comment -%}
Glossary index (#191). COUNTED PAGES — this is the definition criterion 1
requires: a page counts iff its term entries carry the markup below, and
the index links to the id on that entry. Terms are NOT hand-listed: the
grouped list below is generated from these source pages at build time
(the /search/ #177 precedent) and each link uses relative_url + #fragment.

  g-term rows  (<tr class="g-term" id="term-…"><td>Term</td>…)
    /ai/agents-in-action/glossary/          (128 terms)
    /ai/building-with-llms/glossary/        (71 terms)
    /ai/generative-media/glossary/          (77 terms)
    /ai/llm-serving/glossary/               (188 terms)
    /ai/multimodal/glossary/                (54 terms)
    /math/linear-algebra/glossary/          (80 terms; ids pre-date #191)
    /math/statistics/glossary/              (114 terms)
  dt items     (<div class="gloss-item" id="term-…"><dt>Term <a>Part N</a></dt>…)
    /ai/llm-training/glossary/              (78 terms)

Total: 790 terms from 8 glossaries. Term ids are `term-<slug>` — slug =
lowercase, runs of non-[a-z0-9] collapsed to one hyphen, trimmed (#180
stampHeadingIds rule), with -2/-3 suffixes on collision within a page
(e.g. Agents "Pass@k" vs "pass^k"). Every id was collision-checked
against the page's pre-existing ids before insertion.

NOT counted (appendix glossary pages without term-entry markup — their
rows are routing/notation/identity tables, not term→definition entries,
so there is no per-term anchor to link to; listing them would need new
per-row ids in a different shape):
  /math/calculus/glossary/            (notation & identities tables)
  /math/calculus-in-motion/glossary/  (routing + operators tables)
  /math/probability/glossary/         (terms + distribution tables)
  /math/probability-in-action/glossary/ (routing + algorithms tables)

assets/js/glossary-filter.js (defer, this page only) filters the static
list in place: it hides non-matching term entries (and a
group heading/link when its whole group hides), updates the aria-live
count, and never removes DOM nodes. With JS off the grouped list below
is complete and every link resolves.
{%- endcomment -%}
<form id="glossary-filter-form" role="search">
  <label for="glossary-filter-input">Filter glossary terms</label>
  <input id="glossary-filter-input" class="hit-44" type="search" name="q" placeholder="eigen, posterior, paged attention…" autocomplete="off" aria-describedby="glossary-filter-status">
  <p id="glossary-filter-status" class="glossary-filter-status" role="status" aria-live="polite" aria-atomic="true">790 terms from 8 glossaries. Type to filter.</p>
</form>
<div id="glossary-index-list">
  <h2 class="era-heading" data-glo-group="llm_training">LLM Training</h2>
  <p class="glossary-group-link" data-glo-group="llm_training"><a href="{{ '/ai/llm-training/glossary/' | relative_url }}">Open the LLM Training glossary</a></p>
  <ul class="glossary-terms" data-glo-list="llm_training">
    <li data-glo-term data-term-group="llm_training" data-term="active sampling"><a href="{{ '/ai/llm-training/glossary/' | relative_url }}#term-active-sampling">Active sampling</a></li>
    <li data-glo-term data-term-group="llm_training" data-term="autoregressive generation"><a href="{{ '/ai/llm-training/glossary/' | relative_url }}#term-autoregressive-generation">Autoregressive generation</a></li>
    <li data-glo-term data-term-group="llm_training" data-term="best-fit document packing"><a href="{{ '/ai/llm-training/glossary/' | relative_url }}#term-best-fit-document-packing">Best-fit document packing</a></li>
    <li data-glo-term data-term-group="llm_training" data-term="bfcl"><a href="{{ '/ai/llm-training/glossary/' | relative_url }}#term-bfcl">BFCL</a></li>
    <li data-glo-term data-term-group="llm_training" data-term="byte-level bpe"><a href="{{ '/ai/llm-training/glossary/' | relative_url }}#term-byte-level-bpe">Byte-level BPE</a></li>
    <li data-glo-term data-term-group="llm_training" data-term="c ≈ 6nd"><a href="{{ '/ai/llm-training/glossary/' | relative_url }}#term-c-6nd">C ≈ 6ND</a></li>
    <li data-glo-term data-term-group="llm_training" data-term="catastrophic forgetting / alignment tax"><a href="{{ '/ai/llm-training/glossary/' | relative_url }}#term-catastrophic-forgetting-alignment-tax">Catastrophic forgetting / alignment tax</a></li>
    <li data-glo-term data-term-group="llm_training" data-term="chinchilla / compute-optimal"><a href="{{ '/ai/llm-training/glossary/' | relative_url }}#term-chinchilla-compute-optimal">Chinchilla / compute-optimal</a></li>
    <li data-glo-term data-term-group="llm_training" data-term="clip-higher"><a href="{{ '/ai/llm-training/glossary/' | relative_url }}#term-clip-higher">Clip-higher</a></li>
    <li data-glo-term data-term-group="llm_training" data-term="constitutional ai"><a href="{{ '/ai/llm-training/glossary/' | relative_url }}#term-constitutional-ai">Constitutional AI</a></li>
    <li data-glo-term data-term-group="llm_training" data-term="continuous batching"><a href="{{ '/ai/llm-training/glossary/' | relative_url }}#term-continuous-batching">Continuous batching</a></li>
    <li data-glo-term data-term-group="llm_training" data-term="cross-entropy loss"><a href="{{ '/ai/llm-training/glossary/' | relative_url }}#term-cross-entropy-loss">Cross-entropy loss</a></li>
    <li data-glo-term data-term-group="llm_training" data-term="data mixing / epochs"><a href="{{ '/ai/llm-training/glossary/' | relative_url }}#term-data-mixing-epochs">Data mixing / epochs</a></li>
    <li data-glo-term data-term-group="llm_training" data-term="decontamination"><a href="{{ '/ai/llm-training/glossary/' | relative_url }}#term-decontamination">Decontamination</a></li>
    <li data-glo-term data-term-group="llm_training" data-term="defense in depth"><a href="{{ '/ai/llm-training/glossary/' | relative_url }}#term-defense-in-depth">Defense in depth</a></li>
    <li data-glo-term data-term-group="llm_training" data-term="delta learning"><a href="{{ '/ai/llm-training/glossary/' | relative_url }}#term-delta-learning">Delta learning</a></li>
    <li data-glo-term data-term-group="llm_training" data-term="dpo"><a href="{{ '/ai/llm-training/glossary/' | relative_url }}#term-dpo">DPO</a></li>
    <li data-glo-term data-term-group="llm_training" data-term="elo / bradley-terry arena"><a href="{{ '/ai/llm-training/glossary/' | relative_url }}#term-elo-bradley-terry-arena">Elo / Bradley-Terry arena</a></li>
    <li data-glo-term data-term-group="llm_training" data-term="environment role"><a href="{{ '/ai/llm-training/glossary/' | relative_url }}#term-environment-role">Environment role</a></li>
    <li data-glo-term data-term-group="llm_training" data-term="fill-in-the-middle (fim)"><a href="{{ '/ai/llm-training/glossary/' | relative_url }}#term-fill-in-the-middle-fim">Fill-in-the-middle (FIM)</a></li>
    <li data-glo-term data-term-group="llm_training" data-term="fsdp / zero"><a href="{{ '/ai/llm-training/glossary/' | relative_url }}#term-fsdp-zero">FSDP / ZeRO</a></li>
    <li data-glo-term data-term-group="llm_training" data-term="function calling / tool use"><a href="{{ '/ai/llm-training/glossary/' | relative_url }}#term-function-calling-tool-use">Function calling / tool use</a></li>
    <li data-glo-term data-term-group="llm_training" data-term="gradient accumulation / packing"><a href="{{ '/ai/llm-training/glossary/' | relative_url }}#term-gradient-accumulation-packing">Gradient accumulation / packing</a></li>
    <li data-glo-term data-term-group="llm_training" data-term="gradient clipping"><a href="{{ '/ai/llm-training/glossary/' | relative_url }}#term-gradient-clipping">Gradient clipping</a></li>
    <li data-glo-term data-term-group="llm_training" data-term="grouped-query attention (gqa)"><a href="{{ '/ai/llm-training/glossary/' | relative_url }}#term-grouped-query-attention-gqa">Grouped-query attention (GQA)</a></li>
    <li data-glo-term data-term-group="llm_training" data-term="grpo"><a href="{{ '/ai/llm-training/glossary/' | relative_url }}#term-grpo">GRPO</a></li>
    <li data-glo-term data-term-group="llm_training" data-term="gzip compressibility filter"><a href="{{ '/ai/llm-training/glossary/' | relative_url }}#term-gzip-compressibility-filter">gzip compressibility filter</a></li>
    <li data-glo-term data-term-group="llm_training" data-term="helmet"><a href="{{ '/ai/llm-training/glossary/' | relative_url }}#term-helmet">HELMET</a></li>
    <li data-glo-term data-term-group="llm_training" data-term="integration test"><a href="{{ '/ai/llm-training/glossary/' | relative_url }}#term-integration-test">Integration test</a></li>
    <li data-glo-term data-term-group="llm_training" data-term="intra-document masking"><a href="{{ '/ai/llm-training/glossary/' | relative_url }}#term-intra-document-masking">Intra-document masking</a></li>
    <li data-glo-term data-term-group="llm_training" data-term="kl–reward frontier"><a href="{{ '/ai/llm-training/glossary/' | relative_url }}#term-kl-reward-frontier">KL–reward frontier</a></li>
    <li data-glo-term data-term-group="llm_training" data-term="kv cache"><a href="{{ '/ai/llm-training/glossary/' | relative_url }}#term-kv-cache">KV cache</a></li>
    <li data-glo-term data-term-group="llm_training" data-term="length bias"><a href="{{ '/ai/llm-training/glossary/' | relative_url }}#term-length-bias">Length bias</a></li>
    <li data-glo-term data-term-group="llm_training" data-term="length normalization"><a href="{{ '/ai/llm-training/glossary/' | relative_url }}#term-length-normalization">Length normalization</a></li>
    <li data-glo-term data-term-group="llm_training" data-term="llm-as-judge / position bias"><a href="{{ '/ai/llm-training/glossary/' | relative_url }}#term-llm-as-judge-position-bias">LLM-as-judge / position bias</a></li>
    <li data-glo-term data-term-group="llm_training" data-term="long-context extension"><a href="{{ '/ai/llm-training/glossary/' | relative_url }}#term-long-context-extension">Long-context extension</a></li>
    <li data-glo-term data-term-group="llm_training" data-term="longppl"><a href="{{ '/ai/llm-training/glossary/' | relative_url }}#term-longppl">LongPPL</a></li>
    <li data-glo-term data-term-group="llm_training" data-term="lora / qlora"><a href="{{ '/ai/llm-training/glossary/' | relative_url }}#term-lora-qlora">LoRA / QLoRA</a></li>
    <li data-glo-term data-term-group="llm_training" data-term="mcp"><a href="{{ '/ai/llm-training/glossary/' | relative_url }}#term-mcp">MCP</a></li>
    <li data-glo-term data-term-group="llm_training" data-term="mfu"><a href="{{ '/ai/llm-training/glossary/' | relative_url }}#term-mfu">MFU</a></li>
    <li data-glo-term data-term-group="llm_training" data-term="microanneal"><a href="{{ '/ai/llm-training/glossary/' | relative_url }}#term-microanneal">Microanneal</a></li>
    <li data-glo-term data-term-group="llm_training" data-term="mid-training anneal"><a href="{{ '/ai/llm-training/glossary/' | relative_url }}#term-mid-training-anneal">Mid-training anneal</a></li>
    <li data-glo-term data-term-group="llm_training" data-term="minhash / lsh"><a href="{{ '/ai/llm-training/glossary/' | relative_url }}#term-minhash-lsh">MinHash / LSH</a></li>
    <li data-glo-term data-term-group="llm_training" data-term="mixture of experts (moe)"><a href="{{ '/ai/llm-training/glossary/' | relative_url }}#term-mixture-of-experts-moe">Mixture of experts (MoE)</a></li>
    <li data-glo-term data-term-group="llm_training" data-term="model card"><a href="{{ '/ai/llm-training/glossary/' | relative_url }}#term-model-card">Model card</a></li>
    <li data-glo-term data-term-group="llm_training" data-term="model souping / merging"><a href="{{ '/ai/llm-training/glossary/' | relative_url }}#term-model-souping-merging">Model souping / merging</a></li>
    <li data-glo-term data-term-group="llm_training" data-term="multi-turn preference"><a href="{{ '/ai/llm-training/glossary/' | relative_url }}#term-multi-turn-preference">Multi-turn preference</a></li>
    <li data-glo-term data-term-group="llm_training" data-term="n-gram sparsity"><a href="{{ '/ai/llm-training/glossary/' | relative_url }}#term-n-gram-sparsity">n-gram sparsity</a></li>
    <li data-glo-term data-term-group="llm_training" data-term="no std normalization"><a href="{{ '/ai/llm-training/glossary/' | relative_url }}#term-no-std-normalization">No std normalization</a></li>
    <li data-glo-term data-term-group="llm_training" data-term="offline difficulty filtering"><a href="{{ '/ai/llm-training/glossary/' | relative_url }}#term-offline-difficulty-filtering">Offline difficulty filtering</a></li>
    <li data-glo-term data-term-group="llm_training" data-term="olmes"><a href="{{ '/ai/llm-training/glossary/' | relative_url }}#term-olmes">OLMES</a></li>
    <li data-glo-term data-term-group="llm_training" data-term="pass@k"><a href="{{ '/ai/llm-training/glossary/' | relative_url }}#term-pass-k">pass@k</a></li>
    <li data-glo-term data-term-group="llm_training" data-term="perplexity"><a href="{{ '/ai/llm-training/glossary/' | relative_url }}#term-perplexity">Perplexity</a></li>
    <li data-glo-term data-term-group="llm_training" data-term="position interpolation"><a href="{{ '/ai/llm-training/glossary/' | relative_url }}#term-position-interpolation">Position interpolation</a></li>
    <li data-glo-term data-term-group="llm_training" data-term="ppo clipped objective"><a href="{{ '/ai/llm-training/glossary/' | relative_url }}#term-ppo-clipped-objective">PPO clipped objective</a></li>
    <li data-glo-term data-term-group="llm_training" data-term="prefill vs. decode"><a href="{{ '/ai/llm-training/glossary/' | relative_url }}#term-prefill-vs-decode">Prefill vs. decode</a></li>
    <li data-glo-term data-term-group="llm_training" data-term="prompt injection vs. jailbreaking"><a href="{{ '/ai/llm-training/glossary/' | relative_url }}#term-prompt-injection-vs-jailbreaking">Prompt injection vs. jailbreaking</a></li>
    <li data-glo-term data-term-group="llm_training" data-term="quantization"><a href="{{ '/ai/llm-training/glossary/' | relative_url }}#term-quantization">Quantization</a></li>
    <li data-glo-term data-term-group="llm_training" data-term="residual stream"><a href="{{ '/ai/llm-training/glossary/' | relative_url }}#term-residual-stream">Residual stream</a></li>
    <li data-glo-term data-term-group="llm_training" data-term="reward hacking"><a href="{{ '/ai/llm-training/glossary/' | relative_url }}#term-reward-hacking">Reward hacking</a></li>
    <li data-glo-term data-term-group="llm_training" data-term="reward model"><a href="{{ '/ai/llm-training/glossary/' | relative_url }}#term-reward-model">Reward model</a></li>
    <li data-glo-term data-term-group="llm_training" data-term="rlvr"><a href="{{ '/ai/llm-training/glossary/' | relative_url }}#term-rlvr">RLVR</a></li>
    <li data-glo-term data-term-group="llm_training" data-term="rmsnorm / qk-norm"><a href="{{ '/ai/llm-training/glossary/' | relative_url }}#term-rmsnorm-qk-norm">RMSNorm / QK-norm</a></li>
    <li data-glo-term data-term-group="llm_training" data-term="rope"><a href="{{ '/ai/llm-training/glossary/' | relative_url }}#term-rope">RoPE</a></li>
    <li data-glo-term data-term-group="llm_training" data-term="rope base-frequency scaling"><a href="{{ '/ai/llm-training/glossary/' | relative_url }}#term-rope-base-frequency-scaling">RoPE base-frequency scaling</a></li>
    <li data-glo-term data-term-group="llm_training" data-term="ruler"><a href="{{ '/ai/llm-training/glossary/' | relative_url }}#term-ruler">RULER</a></li>
    <li data-glo-term data-term-group="llm_training" data-term="self-attention"><a href="{{ '/ai/llm-training/glossary/' | relative_url }}#term-self-attention">Self-attention</a></li>
    <li data-glo-term data-term-group="llm_training" data-term="simfc"><a href="{{ '/ai/llm-training/glossary/' | relative_url }}#term-simfc">SimFC</a></li>
    <li data-glo-term data-term-group="llm_training" data-term="speculative decoding"><a href="{{ '/ai/llm-training/glossary/' | relative_url }}#term-speculative-decoding">Speculative decoding</a></li>
    <li data-glo-term data-term-group="llm_training" data-term="spurious rewards"><a href="{{ '/ai/llm-training/glossary/' | relative_url }}#term-spurious-rewards">Spurious rewards</a></li>
    <li data-glo-term data-term-group="llm_training" data-term="static vs. contextual embedding"><a href="{{ '/ai/llm-training/glossary/' | relative_url }}#term-static-vs-contextual-embedding">Static vs. contextual embedding</a></li>
    <li data-glo-term data-term-group="llm_training" data-term="swiglu"><a href="{{ '/ai/llm-training/glossary/' | relative_url }}#term-swiglu">SwiGLU</a></li>
    <li data-glo-term data-term-group="llm_training" data-term="synthetic aggregation (cwe / rex)"><a href="{{ '/ai/llm-training/glossary/' | relative_url }}#term-synthetic-aggregation-cwe-rex">Synthetic aggregation (CWE / REX)</a></li>
    <li data-glo-term data-term-group="llm_training" data-term="token-level loss"><a href="{{ '/ai/llm-training/glossary/' | relative_url }}#term-token-level-loss">Token-level loss</a></li>
    <li data-glo-term data-term-group="llm_training" data-term="truncated importance sampling"><a href="{{ '/ai/llm-training/glossary/' | relative_url }}#term-truncated-importance-sampling">Truncated importance sampling</a></li>
    <li data-glo-term data-term-group="llm_training" data-term="wsd schedule"><a href="{{ '/ai/llm-training/glossary/' | relative_url }}#term-wsd-schedule">WSD schedule</a></li>
    <li data-glo-term data-term-group="llm_training" data-term="yarn"><a href="{{ '/ai/llm-training/glossary/' | relative_url }}#term-yarn">YaRN</a></li>
    <li data-glo-term data-term-group="llm_training" data-term="zero-gradient filtering"><a href="{{ '/ai/llm-training/glossary/' | relative_url }}#term-zero-gradient-filtering">Zero-gradient filtering</a></li>
  </ul>
  <h2 class="era-heading" data-glo-group="llm_serving">LLM Serving</h2>
  <p class="glossary-group-link" data-glo-group="llm_serving"><a href="{{ '/ai/llm-serving/glossary/' | relative_url }}">Open the LLM Serving glossary</a></p>
  <ul class="glossary-terms" data-glo-list="llm_serving">
    <li data-glo-term data-term-group="llm_serving" data-term="accelerator zoo"><a href="{{ '/ai/llm-serving/glossary/' | relative_url }}#term-accelerator-zoo">Accelerator zoo</a></li>
    <li data-glo-term data-term-group="llm_serving" data-term="acceptance rate"><a href="{{ '/ai/llm-serving/glossary/' | relative_url }}#term-acceptance-rate">Acceptance rate</a></li>
    <li data-glo-term data-term-group="llm_serving" data-term="activation outlier"><a href="{{ '/ai/llm-serving/glossary/' | relative_url }}#term-activation-outlier">Activation outlier</a></li>
    <li data-glo-term data-term-group="llm_serving" data-term="active parameters"><a href="{{ '/ai/llm-serving/glossary/' | relative_url }}#term-active-parameters">Active parameters</a></li>
    <li data-glo-term data-term-group="llm_serving" data-term="admission control"><a href="{{ '/ai/llm-serving/glossary/' | relative_url }}#term-admission-control">Admission control</a></li>
    <li data-glo-term data-term-group="llm_serving" data-term="aging"><a href="{{ '/ai/llm-serving/glossary/' | relative_url }}#term-aging">Aging</a></li>
    <li data-glo-term data-term-group="llm_serving" data-term="all-reduce"><a href="{{ '/ai/llm-serving/glossary/' | relative_url }}#term-all-reduce">All-reduce</a></li>
    <li data-glo-term data-term-group="llm_serving" data-term="all-to-all"><a href="{{ '/ai/llm-serving/glossary/' | relative_url }}#term-all-to-all">All-to-all</a></li>
    <li data-glo-term data-term-group="llm_serving" data-term="arithmetic intensity"><a href="{{ '/ai/llm-serving/glossary/' | relative_url }}#term-arithmetic-intensity">Arithmetic intensity</a></li>
    <li data-glo-term data-term-group="llm_serving" data-term="attention sink"><a href="{{ '/ai/llm-serving/glossary/' | relative_url }}#term-attention-sink">Attention sink</a></li>
    <li data-glo-term data-term-group="llm_serving" data-term="backpressure"><a href="{{ '/ai/llm-serving/glossary/' | relative_url }}#term-backpressure">Backpressure</a></li>
    <li data-glo-term data-term-group="llm_serving" data-term="batch invariance"><a href="{{ '/ai/llm-serving/glossary/' | relative_url }}#term-batch-invariance">Batch invariance</a></li>
    <li data-glo-term data-term-group="llm_serving" data-term="batch size (max_num_seqs)"><a href="{{ '/ai/llm-serving/glossary/' | relative_url }}#term-batch-size-max-num-seqs">Batch size (max_num_seqs)</a></li>
    <li data-glo-term data-term-group="llm_serving" data-term="block manager"><a href="{{ '/ai/llm-serving/glossary/' | relative_url }}#term-block-manager">Block manager</a></li>
    <li data-glo-term data-term-group="llm_serving" data-term="block size"><a href="{{ '/ai/llm-serving/glossary/' | relative_url }}#term-block-size">Block size</a></li>
    <li data-glo-term data-term-group="llm_serving" data-term="block table"><a href="{{ '/ai/llm-serving/glossary/' | relative_url }}#term-block-table">Block table</a></li>
    <li data-glo-term data-term-group="llm_serving" data-term="bottleneck (memory vs compute)"><a href="{{ '/ai/llm-serving/glossary/' | relative_url }}#term-bottleneck-memory-vs-compute">Bottleneck (memory vs compute)</a></li>
    <li data-glo-term data-term-group="llm_serving" data-term="cache hit rate"><a href="{{ '/ai/llm-serving/glossary/' | relative_url }}#term-cache-hit-rate">Cache hit rate</a></li>
    <li data-glo-term data-term-group="llm_serving" data-term="cache-aware routing"><a href="{{ '/ai/llm-serving/glossary/' | relative_url }}#term-cache-aware-routing">Cache-aware routing</a></li>
    <li data-glo-term data-term-group="llm_serving" data-term="calibration"><a href="{{ '/ai/llm-serving/glossary/' | relative_url }}#term-calibration">Calibration</a></li>
    <li data-glo-term data-term-group="llm_serving" data-term="capacity planning"><a href="{{ '/ai/llm-serving/glossary/' | relative_url }}#term-capacity-planning">Capacity planning</a></li>
    <li data-glo-term data-term-group="llm_serving" data-term="chunked prefill"><a href="{{ '/ai/llm-serving/glossary/' | relative_url }}#term-chunked-prefill">Chunked prefill</a></li>
    <li data-glo-term data-term-group="llm_serving" data-term="cold start"><a href="{{ '/ai/llm-serving/glossary/' | relative_url }}#term-cold-start">Cold start</a></li>
    <li data-glo-term data-term-group="llm_serving" data-term="compute-bound"><a href="{{ '/ai/llm-serving/glossary/' | relative_url }}#term-compute-bound">Compute-bound</a></li>
    <li data-glo-term data-term-group="llm_serving" data-term="connector (kv)"><a href="{{ '/ai/llm-serving/glossary/' | relative_url }}#term-connector-kv">Connector (KV)</a></li>
    <li data-glo-term data-term-group="llm_serving" data-term="context length"><a href="{{ '/ai/llm-serving/glossary/' | relative_url }}#term-context-length">Context length</a></li>
    <li data-glo-term data-term-group="llm_serving" data-term="context parallelism (cp)"><a href="{{ '/ai/llm-serving/glossary/' | relative_url }}#term-context-parallelism-cp">Context parallelism (CP)</a></li>
    <li data-glo-term data-term-group="llm_serving" data-term="continuous batching"><a href="{{ '/ai/llm-serving/glossary/' | relative_url }}#term-continuous-batching">Continuous batching</a></li>
    <li data-glo-term data-term-group="llm_serving" data-term="copy-on-write"><a href="{{ '/ai/llm-serving/glossary/' | relative_url }}#term-copy-on-write">Copy-on-write</a></li>
    <li data-glo-term data-term-group="llm_serving" data-term="cost per task"><a href="{{ '/ai/llm-serving/glossary/' | relative_url }}#term-cost-per-task">Cost per task</a></li>
    <li data-glo-term data-term-group="llm_serving" data-term="cuda graph"><a href="{{ '/ai/llm-serving/glossary/' | relative_url }}#term-cuda-graph">CUDA graph</a></li>
    <li data-glo-term data-term-group="llm_serving" data-term="data parallelism (dp)"><a href="{{ '/ai/llm-serving/glossary/' | relative_url }}#term-data-parallelism-dp">Data parallelism (DP)</a></li>
    <li data-glo-term data-term-group="llm_serving" data-term="decode"><a href="{{ '/ai/llm-serving/glossary/' | relative_url }}#term-decode">Decode</a></li>
    <li data-glo-term data-term-group="llm_serving" data-term="decode worker"><a href="{{ '/ai/llm-serving/glossary/' | relative_url }}#term-decode-worker">Decode worker</a></li>
    <li data-glo-term data-term-group="llm_serving" data-term="deepep"><a href="{{ '/ai/llm-serving/glossary/' | relative_url }}#term-deepep">DeepEP</a></li>
    <li data-glo-term data-term-group="llm_serving" data-term="defragmentation"><a href="{{ '/ai/llm-serving/glossary/' | relative_url }}#term-defragmentation">Defragmentation</a></li>
    <li data-glo-term data-term-group="llm_serving" data-term="disaggregation (pd)"><a href="{{ '/ai/llm-serving/glossary/' | relative_url }}#term-disaggregation-pd">Disaggregation (PD)</a></li>
    <li data-glo-term data-term-group="llm_serving" data-term="distributed kv cache"><a href="{{ '/ai/llm-serving/glossary/' | relative_url }}#term-distributed-kv-cache">Distributed KV cache</a></li>
    <li data-glo-term data-term-group="llm_serving" data-term="dp-attention"><a href="{{ '/ai/llm-serving/glossary/' | relative_url }}#term-dp-attention">DP-attention</a></li>
    <li data-glo-term data-term-group="llm_serving" data-term="draft model"><a href="{{ '/ai/llm-serving/glossary/' | relative_url }}#term-draft-model">Draft model</a></li>
    <li data-glo-term data-term-group="llm_serving" data-term="draft tree"><a href="{{ '/ai/llm-serving/glossary/' | relative_url }}#term-draft-tree">Draft tree</a></li>
    <li data-glo-term data-term-group="llm_serving" data-term="duoattention"><a href="{{ '/ai/llm-serving/glossary/' | relative_url }}#term-duoattention">DuoAttention</a></li>
    <li data-glo-term data-term-group="llm_serving" data-term="eagle"><a href="{{ '/ai/llm-serving/glossary/' | relative_url }}#term-eagle">EAGLE</a></li>
    <li data-glo-term data-term-group="llm_serving" data-term="end-to-end latency"><a href="{{ '/ai/llm-serving/glossary/' | relative_url }}#term-end-to-end-latency">End-to-end latency</a></li>
    <li data-glo-term data-term-group="llm_serving" data-term="energy per token"><a href="{{ '/ai/llm-serving/glossary/' | relative_url }}#term-energy-per-token">Energy per token</a></li>
    <li data-glo-term data-term-group="llm_serving" data-term="engine"><a href="{{ '/ai/llm-serving/glossary/' | relative_url }}#term-engine">Engine</a></li>
    <li data-glo-term data-term-group="llm_serving" data-term="eplb"><a href="{{ '/ai/llm-serving/glossary/' | relative_url }}#term-eplb">EPLB</a></li>
    <li data-glo-term data-term-group="llm_serving" data-term="eviction (kv)"><a href="{{ '/ai/llm-serving/glossary/' | relative_url }}#term-eviction-kv">Eviction (KV)</a></li>
    <li data-glo-term data-term-group="llm_serving" data-term="expert"><a href="{{ '/ai/llm-serving/glossary/' | relative_url }}#term-expert">Expert</a></li>
    <li data-glo-term data-term-group="llm_serving" data-term="expert parallelism (ep)"><a href="{{ '/ai/llm-serving/glossary/' | relative_url }}#term-expert-parallelism-ep">Expert parallelism (EP)</a></li>
    <li data-glo-term data-term-group="llm_serving" data-term="expert router"><a href="{{ '/ai/llm-serving/glossary/' | relative_url }}#term-expert-router">Expert router</a></li>
    <li data-glo-term data-term-group="llm_serving" data-term="fair queueing"><a href="{{ '/ai/llm-serving/glossary/' | relative_url }}#term-fair-queueing">Fair queueing</a></li>
    <li data-glo-term data-term-group="llm_serving" data-term="fcfs"><a href="{{ '/ai/llm-serving/glossary/' | relative_url }}#term-fcfs">FCFS</a></li>
    <li data-glo-term data-term-group="llm_serving" data-term="first-token latency"><a href="{{ '/ai/llm-serving/glossary/' | relative_url }}#term-first-token-latency">First-token latency</a></li>
    <li data-glo-term data-term-group="llm_serving" data-term="flashattention"><a href="{{ '/ai/llm-serving/glossary/' | relative_url }}#term-flashattention">FlashAttention</a></li>
    <li data-glo-term data-term-group="llm_serving" data-term="fp4"><a href="{{ '/ai/llm-serving/glossary/' | relative_url }}#term-fp4">FP4</a></li>
    <li data-glo-term data-term-group="llm_serving" data-term="fp8 (e4m3 / e5m2)"><a href="{{ '/ai/llm-serving/glossary/' | relative_url }}#term-fp8-e4m3-e5m2">FP8 (E4M3 / E5M2)</a></li>
    <li data-glo-term data-term-group="llm_serving" data-term="fragmentation"><a href="{{ '/ai/llm-serving/glossary/' | relative_url }}#term-fragmentation">Fragmentation</a></li>
    <li data-glo-term data-term-group="llm_serving" data-term="fsm (finite state machine)"><a href="{{ '/ai/llm-serving/glossary/' | relative_url }}#term-fsm-finite-state-machine">FSM (finite state machine)</a></li>
    <li data-glo-term data-term-group="llm_serving" data-term="gateway"><a href="{{ '/ai/llm-serving/glossary/' | relative_url }}#term-gateway">Gateway</a></li>
    <li data-glo-term data-term-group="llm_serving" data-term="goodput"><a href="{{ '/ai/llm-serving/glossary/' | relative_url }}#term-goodput">Goodput</a></li>
    <li data-glo-term data-term-group="llm_serving" data-term="gpu utilization"><a href="{{ '/ai/llm-serving/glossary/' | relative_url }}#term-gpu-utilization">GPU utilization</a></li>
    <li data-glo-term data-term-group="llm_serving" data-term="gqa"><a href="{{ '/ai/llm-serving/glossary/' | relative_url }}#term-gqa">GQA</a></li>
    <li data-glo-term data-term-group="llm_serving" data-term="graph capture"><a href="{{ '/ai/llm-serving/glossary/' | relative_url }}#term-graph-capture">Graph capture</a></li>
    <li data-glo-term data-term-group="llm_serving" data-term="graph reuse"><a href="{{ '/ai/llm-serving/glossary/' | relative_url }}#term-graph-reuse">Graph reuse</a></li>
    <li data-glo-term data-term-group="llm_serving" data-term="h2o"><a href="{{ '/ai/llm-serving/glossary/' | relative_url }}#term-h2o">H2O</a></li>
    <li data-glo-term data-term-group="llm_serving" data-term="hbm"><a href="{{ '/ai/llm-serving/glossary/' | relative_url }}#term-hbm">HBM</a></li>
    <li data-glo-term data-term-group="llm_serving" data-term="head dimension"><a href="{{ '/ai/llm-serving/glossary/' | relative_url }}#term-head-dimension">Head dimension</a></li>
    <li data-glo-term data-term-group="llm_serving" data-term="head-of-line blocking"><a href="{{ '/ai/llm-serving/glossary/' | relative_url }}#term-head-of-line-blocking">Head-of-line blocking</a></li>
    <li data-glo-term data-term-group="llm_serving" data-term="heavy hitter"><a href="{{ '/ai/llm-serving/glossary/' | relative_url }}#term-heavy-hitter">Heavy hitter</a></li>
    <li data-glo-term data-term-group="llm_serving" data-term="hidden state"><a href="{{ '/ai/llm-serving/glossary/' | relative_url }}#term-hidden-state">Hidden state</a></li>
    <li data-glo-term data-term-group="llm_serving" data-term="hot expert"><a href="{{ '/ai/llm-serving/glossary/' | relative_url }}#term-hot-expert">Hot expert</a></li>
    <li data-glo-term data-term-group="llm_serving" data-term="ici"><a href="{{ '/ai/llm-serving/glossary/' | relative_url }}#term-ici">ICI</a></li>
    <li data-glo-term data-term-group="llm_serving" data-term="image tokens"><a href="{{ '/ai/llm-serving/glossary/' | relative_url }}#term-image-tokens">Image tokens</a></li>
    <li data-glo-term data-term-group="llm_serving" data-term="in-flight batching"><a href="{{ '/ai/llm-serving/glossary/' | relative_url }}#term-in-flight-batching">In-flight batching</a></li>
    <li data-glo-term data-term-group="llm_serving" data-term="inter-token latency (itl)"><a href="{{ '/ai/llm-serving/glossary/' | relative_url }}#term-inter-token-latency-itl">Inter-token latency (ITL)</a></li>
    <li data-glo-term data-term-group="llm_serving" data-term="interconnect"><a href="{{ '/ai/llm-serving/glossary/' | relative_url }}#term-interconnect">Interconnect</a></li>
    <li data-glo-term data-term-group="llm_serving" data-term="json schema"><a href="{{ '/ai/llm-serving/glossary/' | relative_url }}#term-json-schema">JSON schema</a></li>
    <li data-glo-term data-term-group="llm_serving" data-term="jump-forward decoding"><a href="{{ '/ai/llm-serving/glossary/' | relative_url }}#term-jump-forward-decoding">Jump-forward decoding</a></li>
    <li data-glo-term data-term-group="llm_serving" data-term="kernel"><a href="{{ '/ai/llm-serving/glossary/' | relative_url }}#term-kernel">Kernel</a></li>
    <li data-glo-term data-term-group="llm_serving" data-term="kubernetes (k8s)"><a href="{{ '/ai/llm-serving/glossary/' | relative_url }}#term-kubernetes-k8s">Kubernetes (K8s)</a></li>
    <li data-glo-term data-term-group="llm_serving" data-term="kv block"><a href="{{ '/ai/llm-serving/glossary/' | relative_url }}#term-kv-block">KV block</a></li>
    <li data-glo-term data-term-group="llm_serving" data-term="kv cache"><a href="{{ '/ai/llm-serving/glossary/' | relative_url }}#term-kv-cache">KV cache</a></li>
    <li data-glo-term data-term-group="llm_serving" data-term="kv cache hit"><a href="{{ '/ai/llm-serving/glossary/' | relative_url }}#term-kv-cache-hit">KV cache hit</a></li>
    <li data-glo-term data-term-group="llm_serving" data-term="kv compression"><a href="{{ '/ai/llm-serving/glossary/' | relative_url }}#term-kv-compression">KV compression</a></li>
    <li data-glo-term data-term-group="llm_serving" data-term="kv offload"><a href="{{ '/ai/llm-serving/glossary/' | relative_url }}#term-kv-offload">KV offload</a></li>
    <li data-glo-term data-term-group="llm_serving" data-term="kv quantization"><a href="{{ '/ai/llm-serving/glossary/' | relative_url }}#term-kv-quantization">KV quantization</a></li>
    <li data-glo-term data-term-group="llm_serving" data-term="kv transfer"><a href="{{ '/ai/llm-serving/glossary/' | relative_url }}#term-kv-transfer">KV transfer</a></li>
    <li data-glo-term data-term-group="llm_serving" data-term="kv-aware routing"><a href="{{ '/ai/llm-serving/glossary/' | relative_url }}#term-kv-aware-routing">KV-aware routing</a></li>
    <li data-glo-term data-term-group="llm_serving" data-term="latency slo"><a href="{{ '/ai/llm-serving/glossary/' | relative_url }}#term-latency-slo">Latency SLO</a></li>
    <li data-glo-term data-term-group="llm_serving" data-term="length prediction"><a href="{{ '/ai/llm-serving/glossary/' | relative_url }}#term-length-prediction">Length prediction</a></li>
    <li data-glo-term data-term-group="llm_serving" data-term="llguidance"><a href="{{ '/ai/llm-serving/glossary/' | relative_url }}#term-llguidance">LLGuidance</a></li>
    <li data-glo-term data-term-group="llm_serving" data-term="load balancer"><a href="{{ '/ai/llm-serving/glossary/' | relative_url }}#term-load-balancer">Load balancer</a></li>
    <li data-glo-term data-term-group="llm_serving" data-term="load shedding"><a href="{{ '/ai/llm-serving/glossary/' | relative_url }}#term-load-shedding">Load shedding</a></li>
    <li data-glo-term data-term-group="llm_serving" data-term="logit"><a href="{{ '/ai/llm-serving/glossary/' | relative_url }}#term-logit">Logit</a></li>
    <li data-glo-term data-term-group="llm_serving" data-term="long-context"><a href="{{ '/ai/llm-serving/glossary/' | relative_url }}#term-long-context">Long-context</a></li>
    <li data-glo-term data-term-group="llm_serving" data-term="lora"><a href="{{ '/ai/llm-serving/glossary/' | relative_url }}#term-lora">LoRA</a></li>
    <li data-glo-term data-term-group="llm_serving" data-term="mask (logit)"><a href="{{ '/ai/llm-serving/glossary/' | relative_url }}#term-mask-logit">Mask (logit)</a></li>
    <li data-glo-term data-term-group="llm_serving" data-term="mbu"><a href="{{ '/ai/llm-serving/glossary/' | relative_url }}#term-mbu">MBU</a></li>
    <li data-glo-term data-term-group="llm_serving" data-term="medusa"><a href="{{ '/ai/llm-serving/glossary/' | relative_url }}#term-medusa">Medusa</a></li>
    <li data-glo-term data-term-group="llm_serving" data-term="memory wall"><a href="{{ '/ai/llm-serving/glossary/' | relative_url }}#term-memory-wall">Memory wall</a></li>
    <li data-glo-term data-term-group="llm_serving" data-term="mfu"><a href="{{ '/ai/llm-serving/glossary/' | relative_url }}#term-mfu">MFU</a></li>
    <li data-glo-term data-term-group="llm_serving" data-term="mla"><a href="{{ '/ai/llm-serving/glossary/' | relative_url }}#term-mla">MLA</a></li>
    <li data-glo-term data-term-group="llm_serving" data-term="model streamer"><a href="{{ '/ai/llm-serving/glossary/' | relative_url }}#term-model-streamer">Model Streamer</a></li>
    <li data-glo-term data-term-group="llm_serving" data-term="moe"><a href="{{ '/ai/llm-serving/glossary/' | relative_url }}#term-moe">MoE</a></li>
    <li data-glo-term data-term-group="llm_serving" data-term="mooncake"><a href="{{ '/ai/llm-serving/glossary/' | relative_url }}#term-mooncake">Mooncake</a></li>
    <li data-glo-term data-term-group="llm_serving" data-term="mqa"><a href="{{ '/ai/llm-serving/glossary/' | relative_url }}#term-mqa">MQA</a></li>
    <li data-glo-term data-term-group="llm_serving" data-term="multi-lora"><a href="{{ '/ai/llm-serving/glossary/' | relative_url }}#term-multi-lora">Multi-LoRA</a></li>
    <li data-glo-term data-term-group="llm_serving" data-term="multi-tenancy"><a href="{{ '/ai/llm-serving/glossary/' | relative_url }}#term-multi-tenancy">Multi-tenancy</a></li>
    <li data-glo-term data-term-group="llm_serving" data-term="mxfp4"><a href="{{ '/ai/llm-serving/glossary/' | relative_url }}#term-mxfp4">MXFP4</a></li>
    <li data-glo-term data-term-group="llm_serving" data-term="n-gram / prompt lookup"><a href="{{ '/ai/llm-serving/glossary/' | relative_url }}#term-n-gram-prompt-lookup">N-gram / prompt lookup</a></li>
    <li data-glo-term data-term-group="llm_serving" data-term="nixl"><a href="{{ '/ai/llm-serving/glossary/' | relative_url }}#term-nixl">NIXL</a></li>
    <li data-glo-term data-term-group="llm_serving" data-term="node (prefill / decode)"><a href="{{ '/ai/llm-serving/glossary/' | relative_url }}#term-node-prefill-decode">Node (prefill / decode)</a></li>
    <li data-glo-term data-term-group="llm_serving" data-term="noisy neighbour"><a href="{{ '/ai/llm-serving/glossary/' | relative_url }}#term-noisy-neighbour">Noisy neighbour</a></li>
    <li data-glo-term data-term-group="llm_serving" data-term="nvfp4"><a href="{{ '/ai/llm-serving/glossary/' | relative_url }}#term-nvfp4">NVFP4</a></li>
    <li data-glo-term data-term-group="llm_serving" data-term="oom"><a href="{{ '/ai/llm-serving/glossary/' | relative_url }}#term-oom">OOM</a></li>
    <li data-glo-term data-term-group="llm_serving" data-term="open vs closed loop"><a href="{{ '/ai/llm-serving/glossary/' | relative_url }}#term-open-vs-closed-loop">Open vs closed loop</a></li>
    <li data-glo-term data-term-group="llm_serving" data-term="outlines"><a href="{{ '/ai/llm-serving/glossary/' | relative_url }}#term-outlines">Outlines</a></li>
    <li data-glo-term data-term-group="llm_serving" data-term="overload"><a href="{{ '/ai/llm-serving/glossary/' | relative_url }}#term-overload">Overload</a></li>
    <li data-glo-term data-term-group="llm_serving" data-term="padding"><a href="{{ '/ai/llm-serving/glossary/' | relative_url }}#term-padding">Padding</a></li>
    <li data-glo-term data-term-group="llm_serving" data-term="page (kv)"><a href="{{ '/ai/llm-serving/glossary/' | relative_url }}#term-page-kv">Page (KV)</a></li>
    <li data-glo-term data-term-group="llm_serving" data-term="paged kv cache"><a href="{{ '/ai/llm-serving/glossary/' | relative_url }}#term-paged-kv-cache">Paged KV cache</a></li>
    <li data-glo-term data-term-group="llm_serving" data-term="pagedattention"><a href="{{ '/ai/llm-serving/glossary/' | relative_url }}#term-pagedattention">PagedAttention</a></li>
    <li data-glo-term data-term-group="llm_serving" data-term="parallelism"><a href="{{ '/ai/llm-serving/glossary/' | relative_url }}#term-parallelism">Parallelism</a></li>
    <li data-glo-term data-term-group="llm_serving" data-term="percentile (p50 / p90 / p99)"><a href="{{ '/ai/llm-serving/glossary/' | relative_url }}#term-percentile-p50-p90-p99">Percentile (P50 / P90 / P99)</a></li>
    <li data-glo-term data-term-group="llm_serving" data-term="pipeline bubble"><a href="{{ '/ai/llm-serving/glossary/' | relative_url }}#term-pipeline-bubble">Pipeline bubble</a></li>
    <li data-glo-term data-term-group="llm_serving" data-term="pipeline parallelism (pp)"><a href="{{ '/ai/llm-serving/glossary/' | relative_url }}#term-pipeline-parallelism-pp">Pipeline parallelism (PP)</a></li>
    <li data-glo-term data-term-group="llm_serving" data-term="preemption"><a href="{{ '/ai/llm-serving/glossary/' | relative_url }}#term-preemption">Preemption</a></li>
    <li data-glo-term data-term-group="llm_serving" data-term="prefill"><a href="{{ '/ai/llm-serving/glossary/' | relative_url }}#term-prefill">Prefill</a></li>
    <li data-glo-term data-term-group="llm_serving" data-term="prefill worker"><a href="{{ '/ai/llm-serving/glossary/' | relative_url }}#term-prefill-worker">Prefill worker</a></li>
    <li data-glo-term data-term-group="llm_serving" data-term="prefill-decode ratio"><a href="{{ '/ai/llm-serving/glossary/' | relative_url }}#term-prefill-decode-ratio">Prefill-decode ratio</a></li>
    <li data-glo-term data-term-group="llm_serving" data-term="prefix affinity"><a href="{{ '/ai/llm-serving/glossary/' | relative_url }}#term-prefix-affinity">Prefix affinity</a></li>
    <li data-glo-term data-term-group="llm_serving" data-term="prefix caching"><a href="{{ '/ai/llm-serving/glossary/' | relative_url }}#term-prefix-caching">Prefix caching</a></li>
    <li data-glo-term data-term-group="llm_serving" data-term="priority scheduling"><a href="{{ '/ai/llm-serving/glossary/' | relative_url }}#term-priority-scheduling">Priority scheduling</a></li>
    <li data-glo-term data-term-group="llm_serving" data-term="pushdown automaton"><a href="{{ '/ai/llm-serving/glossary/' | relative_url }}#term-pushdown-automaton">Pushdown automaton</a></li>
    <li data-glo-term data-term-group="llm_serving" data-term="pyramidkv"><a href="{{ '/ai/llm-serving/glossary/' | relative_url }}#term-pyramidkv">PyramidKV</a></li>
    <li data-glo-term data-term-group="llm_serving" data-term="quantization"><a href="{{ '/ai/llm-serving/glossary/' | relative_url }}#term-quantization">Quantization</a></li>
    <li data-glo-term data-term-group="llm_serving" data-term="query-aware eviction"><a href="{{ '/ai/llm-serving/glossary/' | relative_url }}#term-query-aware-eviction">Query-aware eviction</a></li>
    <li data-glo-term data-term-group="llm_serving" data-term="quest"><a href="{{ '/ai/llm-serving/glossary/' | relative_url }}#term-quest">Quest</a></li>
    <li data-glo-term data-term-group="llm_serving" data-term="radix tree"><a href="{{ '/ai/llm-serving/glossary/' | relative_url }}#term-radix-tree">Radix tree</a></li>
    <li data-glo-term data-term-group="llm_serving" data-term="radixattention"><a href="{{ '/ai/llm-serving/glossary/' | relative_url }}#term-radixattention">RadixAttention</a></li>
    <li data-glo-term data-term-group="llm_serving" data-term="recompute"><a href="{{ '/ai/llm-serving/glossary/' | relative_url }}#term-recompute">Recompute</a></li>
    <li data-glo-term data-term-group="llm_serving" data-term="rejection sampling"><a href="{{ '/ai/llm-serving/glossary/' | relative_url }}#term-rejection-sampling">Rejection sampling</a></li>
    <li data-glo-term data-term-group="llm_serving" data-term="request routing"><a href="{{ '/ai/llm-serving/glossary/' | relative_url }}#term-request-routing">Request routing</a></li>
    <li data-glo-term data-term-group="llm_serving" data-term="ring attention"><a href="{{ '/ai/llm-serving/glossary/' | relative_url }}#term-ring-attention">Ring attention</a></li>
    <li data-glo-term data-term-group="llm_serving" data-term="roofline"><a href="{{ '/ai/llm-serving/glossary/' | relative_url }}#term-roofline">Roofline</a></li>
    <li data-glo-term data-term-group="llm_serving" data-term="rps"><a href="{{ '/ai/llm-serving/glossary/' | relative_url }}#term-rps">RPS</a></li>
    <li data-glo-term data-term-group="llm_serving" data-term="s-lora"><a href="{{ '/ai/llm-serving/glossary/' | relative_url }}#term-s-lora">S-LoRA</a></li>
    <li data-glo-term data-term-group="llm_serving" data-term="sampling"><a href="{{ '/ai/llm-serving/glossary/' | relative_url }}#term-sampling">Sampling</a></li>
    <li data-glo-term data-term-group="llm_serving" data-term="scale-to-zero"><a href="{{ '/ai/llm-serving/glossary/' | relative_url }}#term-scale-to-zero">Scale-to-zero</a></li>
    <li data-glo-term data-term-group="llm_serving" data-term="scheduler"><a href="{{ '/ai/llm-serving/glossary/' | relative_url }}#term-scheduler">Scheduler</a></li>
    <li data-glo-term data-term-group="llm_serving" data-term="semantic caching"><a href="{{ '/ai/llm-serving/glossary/' | relative_url }}#term-semantic-caching">Semantic caching</a></li>
    <li data-glo-term data-term-group="llm_serving" data-term="serving slo"><a href="{{ '/ai/llm-serving/glossary/' | relative_url }}#term-serving-slo">Serving SLO</a></li>
    <li data-glo-term data-term-group="llm_serving" data-term="sgmv"><a href="{{ '/ai/llm-serving/glossary/' | relative_url }}#term-sgmv">SGMV</a></li>
    <li data-glo-term data-term-group="llm_serving" data-term="sharding"><a href="{{ '/ai/llm-serving/glossary/' | relative_url }}#term-sharding">Sharding</a></li>
    <li data-glo-term data-term-group="llm_serving" data-term="sjf"><a href="{{ '/ai/llm-serving/glossary/' | relative_url }}#term-sjf">SJF</a></li>
    <li data-glo-term data-term-group="llm_serving" data-term="sliding window attention"><a href="{{ '/ai/llm-serving/glossary/' | relative_url }}#term-sliding-window-attention">Sliding window attention</a></li>
    <li data-glo-term data-term-group="llm_serving" data-term="snapkv"><a href="{{ '/ai/llm-serving/glossary/' | relative_url }}#term-snapkv">SnapKV</a></li>
    <li data-glo-term data-term-group="llm_serving" data-term="sparse attention"><a href="{{ '/ai/llm-serving/glossary/' | relative_url }}#term-sparse-attention">Sparse attention</a></li>
    <li data-glo-term data-term-group="llm_serving" data-term="speculative decoding"><a href="{{ '/ai/llm-serving/glossary/' | relative_url }}#term-speculative-decoding">Speculative decoding</a></li>
    <li data-glo-term data-term-group="llm_serving" data-term="srpt"><a href="{{ '/ai/llm-serving/glossary/' | relative_url }}#term-srpt">SRPT</a></li>
    <li data-glo-term data-term-group="llm_serving" data-term="starvation"><a href="{{ '/ai/llm-serving/glossary/' | relative_url }}#term-starvation">Starvation</a></li>
    <li data-glo-term data-term-group="llm_serving" data-term="step time"><a href="{{ '/ai/llm-serving/glossary/' | relative_url }}#term-step-time">Step time</a></li>
    <li data-glo-term data-term-group="llm_serving" data-term="streamingllm"><a href="{{ '/ai/llm-serving/glossary/' | relative_url }}#term-streamingllm">StreamingLLM</a></li>
    <li data-glo-term data-term-group="llm_serving" data-term="structured output"><a href="{{ '/ai/llm-serving/glossary/' | relative_url }}#term-structured-output">Structured output</a></li>
    <li data-glo-term data-term-group="llm_serving" data-term="swap"><a href="{{ '/ai/llm-serving/glossary/' | relative_url }}#term-swap">Swap</a></li>
    <li data-glo-term data-term-group="llm_serving" data-term="tail latency"><a href="{{ '/ai/llm-serving/glossary/' | relative_url }}#term-tail-latency">Tail latency</a></li>
    <li data-glo-term data-term-group="llm_serving" data-term="tensor parallelism (tp)"><a href="{{ '/ai/llm-serving/glossary/' | relative_url }}#term-tensor-parallelism-tp">Tensor parallelism (TP)</a></li>
    <li data-glo-term data-term-group="llm_serving" data-term="thinking tokens"><a href="{{ '/ai/llm-serving/glossary/' | relative_url }}#term-thinking-tokens">Thinking tokens</a></li>
    <li data-glo-term data-term-group="llm_serving" data-term="throughput"><a href="{{ '/ai/llm-serving/glossary/' | relative_url }}#term-throughput">Throughput</a></li>
    <li data-glo-term data-term-group="llm_serving" data-term="tiered kv cache"><a href="{{ '/ai/llm-serving/glossary/' | relative_url }}#term-tiered-kv-cache">Tiered KV cache</a></li>
    <li data-glo-term data-term-group="llm_serving" data-term="time-to-first-token (ttft)"><a href="{{ '/ai/llm-serving/glossary/' | relative_url }}#term-time-to-first-token-ttft">Time-to-first-token (TTFT)</a></li>
    <li data-glo-term data-term-group="llm_serving" data-term="token bucket"><a href="{{ '/ai/llm-serving/glossary/' | relative_url }}#term-token-bucket">Token bucket</a></li>
    <li data-glo-term data-term-group="llm_serving" data-term="token mask"><a href="{{ '/ai/llm-serving/glossary/' | relative_url }}#term-token-mask">Token mask</a></li>
    <li data-glo-term data-term-group="llm_serving" data-term="tool call"><a href="{{ '/ai/llm-serving/glossary/' | relative_url }}#term-tool-call">Tool call</a></li>
    <li data-glo-term data-term-group="llm_serving" data-term="tpot"><a href="{{ '/ai/llm-serving/glossary/' | relative_url }}#term-tpot">TPOT</a></li>
    <li data-glo-term data-term-group="llm_serving" data-term="tree attention"><a href="{{ '/ai/llm-serving/glossary/' | relative_url }}#term-tree-attention">Tree attention</a></li>
    <li data-glo-term data-term-group="llm_serving" data-term="unconstrained decoding"><a href="{{ '/ai/llm-serving/glossary/' | relative_url }}#term-unconstrained-decoding">Unconstrained decoding</a></li>
    <li data-glo-term data-term-group="llm_serving" data-term="verifier"><a href="{{ '/ai/llm-serving/glossary/' | relative_url }}#term-verifier">Verifier</a></li>
    <li data-glo-term data-term-group="llm_serving" data-term="virtual token counter"><a href="{{ '/ai/llm-serving/glossary/' | relative_url }}#term-virtual-token-counter">Virtual token counter</a></li>
    <li data-glo-term data-term-group="llm_serving" data-term="vocab mask"><a href="{{ '/ai/llm-serving/glossary/' | relative_url }}#term-vocab-mask">Vocab mask</a></li>
    <li data-glo-term data-term-group="llm_serving" data-term="wait queue"><a href="{{ '/ai/llm-serving/glossary/' | relative_url }}#term-wait-queue">Wait queue</a></li>
    <li data-glo-term data-term-group="llm_serving" data-term="warmup"><a href="{{ '/ai/llm-serving/glossary/' | relative_url }}#term-warmup">Warmup</a></li>
    <li data-glo-term data-term-group="llm_serving" data-term="weight load"><a href="{{ '/ai/llm-serving/glossary/' | relative_url }}#term-weight-load">Weight load</a></li>
    <li data-glo-term data-term-group="llm_serving" data-term="weight-only quantization"><a href="{{ '/ai/llm-serving/glossary/' | relative_url }}#term-weight-only-quantization">Weight-only quantization</a></li>
    <li data-glo-term data-term-group="llm_serving" data-term="wide ep"><a href="{{ '/ai/llm-serving/glossary/' | relative_url }}#term-wide-ep">Wide EP</a></li>
    <li data-glo-term data-term-group="llm_serving" data-term="workload shape"><a href="{{ '/ai/llm-serving/glossary/' | relative_url }}#term-workload-shape">Workload shape</a></li>
    <li data-glo-term data-term-group="llm_serving" data-term="xgrammar"><a href="{{ '/ai/llm-serving/glossary/' | relative_url }}#term-xgrammar">XGrammar</a></li>
  </ul>
  <h2 class="era-heading" data-glo-group="building_with_llms">Building with LLMs</h2>
  <p class="glossary-group-link" data-glo-group="building_with_llms"><a href="{{ '/ai/building-with-llms/glossary/' | relative_url }}">Open the Building with LLMs glossary</a></p>
  <ul class="glossary-terms" data-glo-list="building_with_llms">
    <li data-glo-term data-term-group="building_with_llms" data-term="acl-filtered retrieval"><a href="{{ '/ai/building-with-llms/glossary/' | relative_url }}#term-acl-filtered-retrieval">ACL-filtered retrieval</a></li>
    <li data-glo-term data-term-group="building_with_llms" data-term="altitude"><a href="{{ '/ai/building-with-llms/glossary/' | relative_url }}#term-altitude">Altitude</a></li>
    <li data-glo-term data-term-group="building_with_llms" data-term="bi-encoder"><a href="{{ '/ai/building-with-llms/glossary/' | relative_url }}#term-bi-encoder">Bi-encoder</a></li>
    <li data-glo-term data-term-group="building_with_llms" data-term="bm25"><a href="{{ '/ai/building-with-llms/glossary/' | relative_url }}#term-bm25">BM25</a></li>
    <li data-glo-term data-term-group="building_with_llms" data-term="boundary effect"><a href="{{ '/ai/building-with-llms/glossary/' | relative_url }}#term-boundary-effect">Boundary effect</a></li>
    <li data-glo-term data-term-group="building_with_llms" data-term="bpe (byte-pair encoding)"><a href="{{ '/ai/building-with-llms/glossary/' | relative_url }}#term-bpe-byte-pair-encoding">BPE (byte-pair encoding)</a></li>
    <li data-glo-term data-term-group="building_with_llms" data-term="cache breakpoint"><a href="{{ '/ai/building-with-llms/glossary/' | relative_url }}#term-cache-breakpoint">Cache breakpoint</a></li>
    <li data-glo-term data-term-group="building_with_llms" data-term="calibration"><a href="{{ '/ai/building-with-llms/glossary/' | relative_url }}#term-calibration">Calibration</a></li>
    <li data-glo-term data-term-group="building_with_llms" data-term="chunking"><a href="{{ '/ai/building-with-llms/glossary/' | relative_url }}#term-chunking">Chunking</a></li>
    <li data-glo-term data-term-group="building_with_llms" data-term="colbert"><a href="{{ '/ai/building-with-llms/glossary/' | relative_url }}#term-colbert">ColBERT</a></li>
    <li data-glo-term data-term-group="building_with_llms" data-term="colpali"><a href="{{ '/ai/building-with-llms/glossary/' | relative_url }}#term-colpali">ColPali</a></li>
    <li data-glo-term data-term-group="building_with_llms" data-term="compaction"><a href="{{ '/ai/building-with-llms/glossary/' | relative_url }}#term-compaction">Compaction</a></li>
    <li data-glo-term data-term-group="building_with_llms" data-term="constrained decoding"><a href="{{ '/ai/building-with-llms/glossary/' | relative_url }}#term-constrained-decoding">Constrained decoding</a></li>
    <li data-glo-term data-term-group="building_with_llms" data-term="context precision"><a href="{{ '/ai/building-with-llms/glossary/' | relative_url }}#term-context-precision">Context precision</a></li>
    <li data-glo-term data-term-group="building_with_llms" data-term="context recall"><a href="{{ '/ai/building-with-llms/glossary/' | relative_url }}#term-context-recall">Context recall</a></li>
    <li data-glo-term data-term-group="building_with_llms" data-term="context rot"><a href="{{ '/ai/building-with-llms/glossary/' | relative_url }}#term-context-rot">Context rot</a></li>
    <li data-glo-term data-term-group="building_with_llms" data-term="context window"><a href="{{ '/ai/building-with-llms/glossary/' | relative_url }}#term-context-window">Context window</a></li>
    <li data-glo-term data-term-group="building_with_llms" data-term="context window as the unit of engineering"><a href="{{ '/ai/building-with-llms/glossary/' | relative_url }}#term-context-window-as-the-unit-of-engineering">Context window as the unit of engineering</a></li>
    <li data-glo-term data-term-group="building_with_llms" data-term="contextual retrieval"><a href="{{ '/ai/building-with-llms/glossary/' | relative_url }}#term-contextual-retrieval">Contextual retrieval</a></li>
    <li data-glo-term data-term-group="building_with_llms" data-term="cosine similarity"><a href="{{ '/ai/building-with-llms/glossary/' | relative_url }}#term-cosine-similarity">Cosine similarity</a></li>
    <li data-glo-term data-term-group="building_with_llms" data-term="crag (corrective rag)"><a href="{{ '/ai/building-with-llms/glossary/' | relative_url }}#term-crag-corrective-rag">CRAG (Corrective RAG)</a></li>
    <li data-glo-term data-term-group="building_with_llms" data-term="cross-encoder"><a href="{{ '/ai/building-with-llms/glossary/' | relative_url }}#term-cross-encoder">Cross-encoder</a></li>
    <li data-glo-term data-term-group="building_with_llms" data-term="data/instruction separation"><a href="{{ '/ai/building-with-llms/glossary/' | relative_url }}#term-data-instruction-separation">Data/instruction separation</a></li>
    <li data-glo-term data-term-group="building_with_llms" data-term="efsearch"><a href="{{ '/ai/building-with-llms/glossary/' | relative_url }}#term-efsearch">efSearch</a></li>
    <li data-glo-term data-term-group="building_with_llms" data-term="embedding"><a href="{{ '/ai/building-with-llms/glossary/' | relative_url }}#term-embedding">Embedding</a></li>
    <li data-glo-term data-term-group="building_with_llms" data-term="eval as the moat"><a href="{{ '/ai/building-with-llms/glossary/' | relative_url }}#term-eval-as-the-moat">Eval as the moat</a></li>
    <li data-glo-term data-term-group="building_with_llms" data-term="eval harness"><a href="{{ '/ai/building-with-llms/glossary/' | relative_url }}#term-eval-harness">Eval harness</a></li>
    <li data-glo-term data-term-group="building_with_llms" data-term="faithfulness"><a href="{{ '/ai/building-with-llms/glossary/' | relative_url }}#term-faithfulness">Faithfulness</a></li>
    <li data-glo-term data-term-group="building_with_llms" data-term="few-shot"><a href="{{ '/ai/building-with-llms/glossary/' | relative_url }}#term-few-shot">Few-shot</a></li>
    <li data-glo-term data-term-group="building_with_llms" data-term="filtered ann"><a href="{{ '/ai/building-with-llms/glossary/' | relative_url }}#term-filtered-ann">Filtered ANN</a></li>
    <li data-glo-term data-term-group="building_with_llms" data-term="format contagion"><a href="{{ '/ai/building-with-llms/glossary/' | relative_url }}#term-format-contagion">Format contagion</a></li>
    <li data-glo-term data-term-group="building_with_llms" data-term="fsm mask"><a href="{{ '/ai/building-with-llms/glossary/' | relative_url }}#term-fsm-mask">FSM mask</a></li>
    <li data-glo-term data-term-group="building_with_llms" data-term="golden set"><a href="{{ '/ai/building-with-llms/glossary/' | relative_url }}#term-golden-set">Golden set</a></li>
    <li data-glo-term data-term-group="building_with_llms" data-term="graphrag"><a href="{{ '/ai/building-with-llms/glossary/' | relative_url }}#term-graphrag">GraphRAG</a></li>
    <li data-glo-term data-term-group="building_with_llms" data-term="groundedness"><a href="{{ '/ai/building-with-llms/glossary/' | relative_url }}#term-groundedness">Groundedness</a></li>
    <li data-glo-term data-term-group="building_with_llms" data-term="held-out set"><a href="{{ '/ai/building-with-llms/glossary/' | relative_url }}#term-held-out-set">Held-out set</a></li>
    <li data-glo-term data-term-group="building_with_llms" data-term="hnsw"><a href="{{ '/ai/building-with-llms/glossary/' | relative_url }}#term-hnsw">HNSW</a></li>
    <li data-glo-term data-term-group="building_with_llms" data-term="hyde"><a href="{{ '/ai/building-with-llms/glossary/' | relative_url }}#term-hyde">HyDE</a></li>
    <li data-glo-term data-term-group="building_with_llms" data-term="idf"><a href="{{ '/ai/building-with-llms/glossary/' | relative_url }}#term-idf">IDF</a></li>
    <li data-glo-term data-term-group="building_with_llms" data-term="ivf"><a href="{{ '/ai/building-with-llms/glossary/' | relative_url }}#term-ivf">IVF</a></li>
    <li data-glo-term data-term-group="building_with_llms" data-term="jit retrieval"><a href="{{ '/ai/building-with-llms/glossary/' | relative_url }}#term-jit-retrieval">JIT retrieval</a></li>
    <li data-glo-term data-term-group="building_with_llms" data-term="json schema"><a href="{{ '/ai/building-with-llms/glossary/' | relative_url }}#term-json-schema">JSON Schema</a></li>
    <li data-glo-term data-term-group="building_with_llms" data-term="jump-forward decoding"><a href="{{ '/ai/building-with-llms/glossary/' | relative_url }}#term-jump-forward-decoding">Jump-forward decoding</a></li>
    <li data-glo-term data-term-group="building_with_llms" data-term="late interaction"><a href="{{ '/ai/building-with-llms/glossary/' | relative_url }}#term-late-interaction">Late interaction</a></li>
    <li data-glo-term data-term-group="building_with_llms" data-term="logprob"><a href="{{ '/ai/building-with-llms/glossary/' | relative_url }}#term-logprob">Logprob</a></li>
    <li data-glo-term data-term-group="building_with_llms" data-term="lost-in-the-middle"><a href="{{ '/ai/building-with-llms/glossary/' | relative_url }}#term-lost-in-the-middle">Lost-in-the-middle</a></li>
    <li data-glo-term data-term-group="building_with_llms" data-term="m (hnsw degree)"><a href="{{ '/ai/building-with-llms/glossary/' | relative_url }}#term-m-hnsw-degree">M (HNSW degree)</a></li>
    <li data-glo-term data-term-group="building_with_llms" data-term="matryoshka"><a href="{{ '/ai/building-with-llms/glossary/' | relative_url }}#term-matryoshka">Matryoshka</a></li>
    <li data-glo-term data-term-group="building_with_llms" data-term="mteb"><a href="{{ '/ai/building-with-llms/glossary/' | relative_url }}#term-mteb">MTEB</a></li>
    <li data-glo-term data-term-group="building_with_llms" data-term="multi-query"><a href="{{ '/ai/building-with-llms/glossary/' | relative_url }}#term-multi-query">Multi-query</a></li>
    <li data-glo-term data-term-group="building_with_llms" data-term="muvera"><a href="{{ '/ai/building-with-llms/glossary/' | relative_url }}#term-muvera">MUVERA</a></li>
    <li data-glo-term data-term-group="building_with_llms" data-term="nprobe"><a href="{{ '/ai/building-with-llms/glossary/' | relative_url }}#term-nprobe">nprobe</a></li>
    <li data-glo-term data-term-group="building_with_llms" data-term="parent-document retrieval"><a href="{{ '/ai/building-with-llms/glossary/' | relative_url }}#term-parent-document-retrieval">Parent-document retrieval</a></li>
    <li data-glo-term data-term-group="building_with_llms" data-term="pass rate"><a href="{{ '/ai/building-with-llms/glossary/' | relative_url }}#term-pass-rate">Pass rate</a></li>
    <li data-glo-term data-term-group="building_with_llms" data-term="prefix cache"><a href="{{ '/ai/building-with-llms/glossary/' | relative_url }}#term-prefix-cache">Prefix cache</a></li>
    <li data-glo-term data-term-group="building_with_llms" data-term="product quantization"><a href="{{ '/ai/building-with-llms/glossary/' | relative_url }}#term-product-quantization">Product quantization</a></li>
    <li data-glo-term data-term-group="building_with_llms" data-term="prompt version"><a href="{{ '/ai/building-with-llms/glossary/' | relative_url }}#term-prompt-version">Prompt version</a></li>
    <li data-glo-term data-term-group="building_with_llms" data-term="rag"><a href="{{ '/ai/building-with-llms/glossary/' | relative_url }}#term-rag">RAG</a></li>
    <li data-glo-term data-term-group="building_with_llms" data-term="raptor"><a href="{{ '/ai/building-with-llms/glossary/' | relative_url }}#term-raptor">RAPTOR</a></li>
    <li data-glo-term data-term-group="building_with_llms" data-term="recall"><a href="{{ '/ai/building-with-llms/glossary/' | relative_url }}#term-recall">Recall</a></li>
    <li data-glo-term data-term-group="building_with_llms" data-term="rrf"><a href="{{ '/ai/building-with-llms/glossary/' | relative_url }}#term-rrf">RRF</a></li>
    <li data-glo-term data-term-group="building_with_llms" data-term="self-rag"><a href="{{ '/ai/building-with-llms/glossary/' | relative_url }}#term-self-rag">Self-RAG</a></li>
    <li data-glo-term data-term-group="building_with_llms" data-term="splade"><a href="{{ '/ai/building-with-llms/glossary/' | relative_url }}#term-splade">SPLADE</a></li>
    <li data-glo-term data-term-group="building_with_llms" data-term="step-back"><a href="{{ '/ai/building-with-llms/glossary/' | relative_url }}#term-step-back">Step-back</a></li>
    <li data-glo-term data-term-group="building_with_llms" data-term="structured notes"><a href="{{ '/ai/building-with-llms/glossary/' | relative_url }}#term-structured-notes">Structured notes</a></li>
    <li data-glo-term data-term-group="building_with_llms" data-term="temperature"><a href="{{ '/ai/building-with-llms/glossary/' | relative_url }}#term-temperature">Temperature</a></li>
    <li data-glo-term data-term-group="building_with_llms" data-term="token"><a href="{{ '/ai/building-with-llms/glossary/' | relative_url }}#term-token">Token</a></li>
    <li data-glo-term data-term-group="building_with_llms" data-term="top-k"><a href="{{ '/ai/building-with-llms/glossary/' | relative_url }}#term-top-k">Top-k</a></li>
    <li data-glo-term data-term-group="building_with_llms" data-term="top-p"><a href="{{ '/ai/building-with-llms/glossary/' | relative_url }}#term-top-p">Top-p</a></li>
    <li data-glo-term data-term-group="building_with_llms" data-term="tpot"><a href="{{ '/ai/building-with-llms/glossary/' | relative_url }}#term-tpot">TPOT</a></li>
    <li data-glo-term data-term-group="building_with_llms" data-term="ttft"><a href="{{ '/ai/building-with-llms/glossary/' | relative_url }}#term-ttft">TTFT</a></li>
  </ul>
  <h2 class="era-heading" data-glo-group="agents_in_action">Agents in Action</h2>
  <p class="glossary-group-link" data-glo-group="agents_in_action"><a href="{{ '/ai/agents-in-action/glossary/' | relative_url }}">Open the Agents in Action glossary</a></p>
  <ul class="glossary-terms" data-glo-list="agents_in_action">
    <li data-glo-term data-term-group="agents_in_action" data-term="a/b power"><a href="{{ '/ai/agents-in-action/glossary/' | relative_url }}#term-a-b-power">A/B power</a></li>
    <li data-glo-term data-term-group="agents_in_action" data-term="a2a"><a href="{{ '/ai/agents-in-action/glossary/' | relative_url }}#term-a2a">A2A</a></li>
    <li data-glo-term data-term-group="agents_in_action" data-term="adapter serving"><a href="{{ '/ai/agents-in-action/glossary/' | relative_url }}#term-adapter-serving">Adapter serving</a></li>
    <li data-glo-term data-term-group="agents_in_action" data-term="agent"><a href="{{ '/ai/agents-in-action/glossary/' | relative_url }}#term-agent">Agent</a></li>
    <li data-glo-term data-term-group="agents_in_action" data-term="agentdojo"><a href="{{ '/ai/agents-in-action/glossary/' | relative_url }}#term-agentdojo">AgentDojo</a></li>
    <li data-glo-term data-term-group="agents_in_action" data-term="ap2"><a href="{{ '/ai/agents-in-action/glossary/' | relative_url }}#term-ap2">AP2</a></li>
    <li data-glo-term data-term-group="agents_in_action" data-term="axial coding"><a href="{{ '/ai/agents-in-action/glossary/' | relative_url }}#term-axial-coding">Axial coding</a></li>
    <li data-glo-term data-term-group="agents_in_action" data-term="backoff"><a href="{{ '/ai/agents-in-action/glossary/' | relative_url }}#term-backoff">Backoff</a></li>
    <li data-glo-term data-term-group="agents_in_action" data-term="camel"><a href="{{ '/ai/agents-in-action/glossary/' | relative_url }}#term-camel">CaMeL</a></li>
    <li data-glo-term data-term-group="agents_in_action" data-term="canary"><a href="{{ '/ai/agents-in-action/glossary/' | relative_url }}#term-canary">Canary</a></li>
    <li data-glo-term data-term-group="agents_in_action" data-term="capability information flow"><a href="{{ '/ai/agents-in-action/glossary/' | relative_url }}#term-capability-information-flow">Capability information flow</a></li>
    <li data-glo-term data-term-group="agents_in_action" data-term="circuit breaker"><a href="{{ '/ai/agents-in-action/glossary/' | relative_url }}#term-circuit-breaker">Circuit breaker</a></li>
    <li data-glo-term data-term-group="agents_in_action" data-term="code execution"><a href="{{ '/ai/agents-in-action/glossary/' | relative_url }}#term-code-execution">Code execution</a></li>
    <li data-glo-term data-term-group="agents_in_action" data-term="cohen's kappa"><a href="{{ '/ai/agents-in-action/glossary/' | relative_url }}#term-cohen-s-kappa">Cohen's kappa</a></li>
    <li data-glo-term data-term-group="agents_in_action" data-term="compaction"><a href="{{ '/ai/agents-in-action/glossary/' | relative_url }}#term-compaction">Compaction</a></li>
    <li data-glo-term data-term-group="agents_in_action" data-term="complexity/value/viability/cost-of-error gate"><a href="{{ '/ai/agents-in-action/glossary/' | relative_url }}#term-complexity-value-viability-cost-of-error-gate">Complexity/value/viability/cost-of-error gate</a></li>
    <li data-glo-term data-term-group="agents_in_action" data-term="computer use"><a href="{{ '/ai/agents-in-action/glossary/' | relative_url }}#term-computer-use">Computer use</a></li>
    <li data-glo-term data-term-group="agents_in_action" data-term="context editing"><a href="{{ '/ai/agents-in-action/glossary/' | relative_url }}#term-context-editing">Context editing</a></li>
    <li data-glo-term data-term-group="agents_in_action" data-term="context folding"><a href="{{ '/ai/agents-in-action/glossary/' | relative_url }}#term-context-folding">Context folding</a></li>
    <li data-glo-term data-term-group="agents_in_action" data-term="context precision"><a href="{{ '/ai/agents-in-action/glossary/' | relative_url }}#term-context-precision">Context precision</a></li>
    <li data-glo-term data-term-group="agents_in_action" data-term="context recall"><a href="{{ '/ai/agents-in-action/glossary/' | relative_url }}#term-context-recall">Context recall</a></li>
    <li data-glo-term data-term-group="agents_in_action" data-term="context window as a data bus (anti-pattern)"><a href="{{ '/ai/agents-in-action/glossary/' | relative_url }}#term-context-window-as-a-data-bus-anti-pattern">Context window as a data bus (anti-pattern)</a></li>
    <li data-glo-term data-term-group="agents_in_action" data-term="cost per completed task"><a href="{{ '/ai/agents-in-action/glossary/' | relative_url }}#term-cost-per-completed-task">Cost per completed task</a></li>
    <li data-glo-term data-term-group="agents_in_action" data-term="coupling"><a href="{{ '/ai/agents-in-action/glossary/' | relative_url }}#term-coupling">Coupling</a></li>
    <li data-glo-term data-term-group="agents_in_action" data-term="coverage matrix"><a href="{{ '/ai/agents-in-action/glossary/' | relative_url }}#term-coverage-matrix">Coverage matrix</a></li>
    <li data-glo-term data-term-group="agents_in_action" data-term="deep research"><a href="{{ '/ai/agents-in-action/glossary/' | relative_url }}#term-deep-research">Deep research</a></li>
    <li data-glo-term data-term-group="agents_in_action" data-term="degraded mode"><a href="{{ '/ai/agents-in-action/glossary/' | relative_url }}#term-degraded-mode">Degraded mode</a></li>
    <li data-glo-term data-term-group="agents_in_action" data-term="distillation"><a href="{{ '/ai/agents-in-action/glossary/' | relative_url }}#term-distillation">Distillation</a></li>
    <li data-glo-term data-term-group="agents_in_action" data-term="diversity collapse"><a href="{{ '/ai/agents-in-action/glossary/' | relative_url }}#term-diversity-collapse">Diversity collapse</a></li>
    <li data-glo-term data-term-group="agents_in_action" data-term="dpo"><a href="{{ '/ai/agents-in-action/glossary/' | relative_url }}#term-dpo">DPO</a></li>
    <li data-glo-term data-term-group="agents_in_action" data-term="dual-llm"><a href="{{ '/ai/agents-in-action/glossary/' | relative_url }}#term-dual-llm">Dual-LLM</a></li>
    <li data-glo-term data-term-group="agents_in_action" data-term="end-state eval"><a href="{{ '/ai/agents-in-action/glossary/' | relative_url }}#term-end-state-eval">End-state eval</a></li>
    <li data-glo-term data-term-group="agents_in_action" data-term="episodic memory"><a href="{{ '/ai/agents-in-action/glossary/' | relative_url }}#term-episodic-memory">Episodic memory</a></li>
    <li data-glo-term data-term-group="agents_in_action" data-term="error analysis"><a href="{{ '/ai/agents-in-action/glossary/' | relative_url }}#term-error-analysis">Error analysis</a></li>
    <li data-glo-term data-term-group="agents_in_action" data-term="errors as data"><a href="{{ '/ai/agents-in-action/glossary/' | relative_url }}#term-errors-as-data">Errors as data</a></li>
    <li data-glo-term data-term-group="agents_in_action" data-term="evaluator-optimiser"><a href="{{ '/ai/agents-in-action/glossary/' | relative_url }}#term-evaluator-optimiser">Evaluator-optimiser</a></li>
    <li data-glo-term data-term-group="agents_in_action" data-term="external notes"><a href="{{ '/ai/agents-in-action/glossary/' | relative_url }}#term-external-notes">External notes</a></li>
    <li data-glo-term data-term-group="agents_in_action" data-term="failure taxonomy"><a href="{{ '/ai/agents-in-action/glossary/' | relative_url }}#term-failure-taxonomy">Failure taxonomy</a></li>
    <li data-glo-term data-term-group="agents_in_action" data-term="faithfulness"><a href="{{ '/ai/agents-in-action/glossary/' | relative_url }}#term-faithfulness">Faithfulness</a></li>
    <li data-glo-term data-term-group="agents_in_action" data-term="fine-tuning"><a href="{{ '/ai/agents-in-action/glossary/' | relative_url }}#term-fine-tuning">Fine-tuning</a></li>
    <li data-glo-term data-term-group="agents_in_action" data-term="gaia"><a href="{{ '/ai/agents-in-action/glossary/' | relative_url }}#term-gaia">GAIA</a></li>
    <li data-glo-term data-term-group="agents_in_action" data-term="gcg"><a href="{{ '/ai/agents-in-action/glossary/' | relative_url }}#term-gcg">GCG</a></li>
    <li data-glo-term data-term-group="agents_in_action" data-term="golden set"><a href="{{ '/ai/agents-in-action/glossary/' | relative_url }}#term-golden-set">Golden set</a></li>
    <li data-glo-term data-term-group="agents_in_action" data-term="grpo"><a href="{{ '/ai/agents-in-action/glossary/' | relative_url }}#term-grpo">GRPO</a></li>
    <li data-glo-term data-term-group="agents_in_action" data-term="harness"><a href="{{ '/ai/agents-in-action/glossary/' | relative_url }}#term-harness">Harness</a></li>
    <li data-glo-term data-term-group="agents_in_action" data-term="held-out set"><a href="{{ '/ai/agents-in-action/glossary/' | relative_url }}#term-held-out-set">Held-out set</a></li>
    <li data-glo-term data-term-group="agents_in_action" data-term="iaa (inter-annotator agreement)"><a href="{{ '/ai/agents-in-action/glossary/' | relative_url }}#term-iaa-inter-annotator-agreement">IAA (inter-annotator agreement)</a></li>
    <li data-glo-term data-term-group="agents_in_action" data-term="idempotency"><a href="{{ '/ai/agents-in-action/glossary/' | relative_url }}#term-idempotency">Idempotency</a></li>
    <li data-glo-term data-term-group="agents_in_action" data-term="implicit signal"><a href="{{ '/ai/agents-in-action/glossary/' | relative_url }}#term-implicit-signal">Implicit signal</a></li>
    <li data-glo-term data-term-group="agents_in_action" data-term="indirect injection"><a href="{{ '/ai/agents-in-action/glossary/' | relative_url }}#term-indirect-injection">Indirect injection</a></li>
    <li data-glo-term data-term-group="agents_in_action" data-term="kto"><a href="{{ '/ai/agents-in-action/glossary/' | relative_url }}#term-kto">KTO</a></li>
    <li data-glo-term data-term-group="agents_in_action" data-term="lats"><a href="{{ '/ai/agents-in-action/glossary/' | relative_url }}#term-lats">LATS</a></li>
    <li data-glo-term data-term-group="agents_in_action" data-term="lethal trifecta"><a href="{{ '/ai/agents-in-action/glossary/' | relative_url }}#term-lethal-trifecta">Lethal trifecta</a></li>
    <li data-glo-term data-term-group="agents_in_action" data-term="llm-as-judge"><a href="{{ '/ai/agents-in-action/glossary/' | relative_url }}#term-llm-as-judge">LLM-as-judge</a></li>
    <li data-glo-term data-term-group="agents_in_action" data-term="long-horizon"><a href="{{ '/ai/agents-in-action/glossary/' | relative_url }}#term-long-horizon">Long-horizon</a></li>
    <li data-glo-term data-term-group="agents_in_action" data-term="loop detection"><a href="{{ '/ai/agents-in-action/glossary/' | relative_url }}#term-loop-detection">Loop detection</a></li>
    <li data-glo-term data-term-group="agents_in_action" data-term="lora"><a href="{{ '/ai/agents-in-action/glossary/' | relative_url }}#term-lora">LoRA</a></li>
    <li data-glo-term data-term-group="agents_in_action" data-term="mcp"><a href="{{ '/ai/agents-in-action/glossary/' | relative_url }}#term-mcp">MCP</a></li>
    <li data-glo-term data-term-group="agents_in_action" data-term="mem0"><a href="{{ '/ai/agents-in-action/glossary/' | relative_url }}#term-mem0">Mem0</a></li>
    <li data-glo-term data-term-group="agents_in_action" data-term="memgpt/letta"><a href="{{ '/ai/agents-in-action/glossary/' | relative_url }}#term-memgpt-letta">MemGPT/Letta</a></li>
    <li data-glo-term data-term-group="agents_in_action" data-term="model context protocol"><a href="{{ '/ai/agents-in-action/glossary/' | relative_url }}#term-model-context-protocol">Model context protocol</a></li>
    <li data-glo-term data-term-group="agents_in_action" data-term="multi-agent"><a href="{{ '/ai/agents-in-action/glossary/' | relative_url }}#term-multi-agent">Multi-agent</a></li>
    <li data-glo-term data-term-group="agents_in_action" data-term="open coding"><a href="{{ '/ai/agents-in-action/glossary/' | relative_url }}#term-open-coding">Open coding</a></li>
    <li data-glo-term data-term-group="agents_in_action" data-term="orchestrator-worker"><a href="{{ '/ai/agents-in-action/glossary/' | relative_url }}#term-orchestrator-worker">Orchestrator-worker</a></li>
    <li data-glo-term data-term-group="agents_in_action" data-term="orchestrator-worker tradeoff"><a href="{{ '/ai/agents-in-action/glossary/' | relative_url }}#term-orchestrator-worker-tradeoff">Orchestrator-worker tradeoff</a></li>
    <li data-glo-term data-term-group="agents_in_action" data-term="order-swap averaging"><a href="{{ '/ai/agents-in-action/glossary/' | relative_url }}#term-order-swap-averaging">Order-swap averaging</a></li>
    <li data-glo-term data-term-group="agents_in_action" data-term="orpo"><a href="{{ '/ai/agents-in-action/glossary/' | relative_url }}#term-orpo">ORPO</a></li>
    <li data-glo-term data-term-group="agents_in_action" data-term="osworld"><a href="{{ '/ai/agents-in-action/glossary/' | relative_url }}#term-osworld">OSWorld</a></li>
    <li data-glo-term data-term-group="agents_in_action" data-term="otel genai"><a href="{{ '/ai/agents-in-action/glossary/' | relative_url }}#term-otel-genai">OTel GenAI</a></li>
    <li data-glo-term data-term-group="agents_in_action" data-term="pair"><a href="{{ '/ai/agents-in-action/glossary/' | relative_url }}#term-pair">PAIR</a></li>
    <li data-glo-term data-term-group="agents_in_action" data-term="pairwise"><a href="{{ '/ai/agents-in-action/glossary/' | relative_url }}#term-pairwise">Pairwise</a></li>
    <li data-glo-term data-term-group="agents_in_action" data-term="parallel tool calls"><a href="{{ '/ai/agents-in-action/glossary/' | relative_url }}#term-parallel-tool-calls">Parallel tool calls</a></li>
    <li data-glo-term data-term-group="agents_in_action" data-term="parallelisation"><a href="{{ '/ai/agents-in-action/glossary/' | relative_url }}#term-parallelisation">Parallelisation</a></li>
    <li data-glo-term data-term-group="agents_in_action" data-term="pareto"><a href="{{ '/ai/agents-in-action/glossary/' | relative_url }}#term-pareto">Pareto</a></li>
    <li data-glo-term data-term-group="agents_in_action" data-term="pass@k"><a href="{{ '/ai/agents-in-action/glossary/' | relative_url }}#term-pass-k">Pass@k</a></li>
    <li data-glo-term data-term-group="agents_in_action" data-term="pass^k"><a href="{{ '/ai/agents-in-action/glossary/' | relative_url }}#term-pass-k-2">pass^k</a></li>
    <li data-glo-term data-term-group="agents_in_action" data-term="permission gate"><a href="{{ '/ai/agents-in-action/glossary/' | relative_url }}#term-permission-gate">Permission gate</a></li>
    <li data-glo-term data-term-group="agents_in_action" data-term="pii redaction"><a href="{{ '/ai/agents-in-action/glossary/' | relative_url }}#term-pii-redaction">PII redaction</a></li>
    <li data-glo-term data-term-group="agents_in_action" data-term="plan-and-execute"><a href="{{ '/ai/agents-in-action/glossary/' | relative_url }}#term-plan-and-execute">Plan-and-execute</a></li>
    <li data-glo-term data-term-group="agents_in_action" data-term="pointwise"><a href="{{ '/ai/agents-in-action/glossary/' | relative_url }}#term-pointwise">Pointwise</a></li>
    <li data-glo-term data-term-group="agents_in_action" data-term="position bias"><a href="{{ '/ai/agents-in-action/glossary/' | relative_url }}#term-position-bias">Position bias</a></li>
    <li data-glo-term data-term-group="agents_in_action" data-term="prefix cache"><a href="{{ '/ai/agents-in-action/glossary/' | relative_url }}#term-prefix-cache">Prefix cache</a></li>
    <li data-glo-term data-term-group="agents_in_action" data-term="procedural memory"><a href="{{ '/ai/agents-in-action/glossary/' | relative_url }}#term-procedural-memory">Procedural memory</a></li>
    <li data-glo-term data-term-group="agents_in_action" data-term="progressive disclosure"><a href="{{ '/ai/agents-in-action/glossary/' | relative_url }}#term-progressive-disclosure">Progressive disclosure</a></li>
    <li data-glo-term data-term-group="agents_in_action" data-term="prompt chaining"><a href="{{ '/ai/agents-in-action/glossary/' | relative_url }}#term-prompt-chaining">Prompt chaining</a></li>
    <li data-glo-term data-term-group="agents_in_action" data-term="prompt injection"><a href="{{ '/ai/agents-in-action/glossary/' | relative_url }}#term-prompt-injection">Prompt injection</a></li>
    <li data-glo-term data-term-group="agents_in_action" data-term="prompt version"><a href="{{ '/ai/agents-in-action/glossary/' | relative_url }}#term-prompt-version">Prompt version</a></li>
    <li data-glo-term data-term-group="agents_in_action" data-term="qlora"><a href="{{ '/ai/agents-in-action/glossary/' | relative_url }}#term-qlora">QLoRA</a></li>
    <li data-glo-term data-term-group="agents_in_action" data-term="rails"><a href="{{ '/ai/agents-in-action/glossary/' | relative_url }}#term-rails">Rails</a></li>
    <li data-glo-term data-term-group="agents_in_action" data-term="react"><a href="{{ '/ai/agents-in-action/glossary/' | relative_url }}#term-react">ReAct</a></li>
    <li data-glo-term data-term-group="agents_in_action" data-term="red-teaming"><a href="{{ '/ai/agents-in-action/glossary/' | relative_url }}#term-red-teaming">Red-teaming</a></li>
    <li data-glo-term data-term-group="agents_in_action" data-term="reflexion"><a href="{{ '/ai/agents-in-action/glossary/' | relative_url }}#term-reflexion">Reflexion</a></li>
    <li data-glo-term data-term-group="agents_in_action" data-term="regression gate"><a href="{{ '/ai/agents-in-action/glossary/' | relative_url }}#term-regression-gate">Regression gate</a></li>
    <li data-glo-term data-term-group="agents_in_action" data-term="rejection sampling"><a href="{{ '/ai/agents-in-action/glossary/' | relative_url }}#term-rejection-sampling">Rejection sampling</a></li>
    <li data-glo-term data-term-group="agents_in_action" data-term="result cache"><a href="{{ '/ai/agents-in-action/glossary/' | relative_url }}#term-result-cache">Result cache</a></li>
    <li data-glo-term data-term-group="agents_in_action" data-term="reward hacking"><a href="{{ '/ai/agents-in-action/glossary/' | relative_url }}#term-reward-hacking">Reward hacking</a></li>
    <li data-glo-term data-term-group="agents_in_action" data-term="risk tier"><a href="{{ '/ai/agents-in-action/glossary/' | relative_url }}#term-risk-tier">Risk tier</a></li>
    <li data-glo-term data-term-group="agents_in_action" data-term="rlvr"><a href="{{ '/ai/agents-in-action/glossary/' | relative_url }}#term-rlvr">RLVR</a></li>
    <li data-glo-term data-term-group="agents_in_action" data-term="rollback"><a href="{{ '/ai/agents-in-action/glossary/' | relative_url }}#term-rollback">Rollback</a></li>
    <li data-glo-term data-term-group="agents_in_action" data-term="routing"><a href="{{ '/ai/agents-in-action/glossary/' | relative_url }}#term-routing">Routing</a></li>
    <li data-glo-term data-term-group="agents_in_action" data-term="routing cascade"><a href="{{ '/ai/agents-in-action/glossary/' | relative_url }}#term-routing-cascade">Routing cascade</a></li>
    <li data-glo-term data-term-group="agents_in_action" data-term="rubric"><a href="{{ '/ai/agents-in-action/glossary/' | relative_url }}#term-rubric">Rubric</a></li>
    <li data-glo-term data-term-group="agents_in_action" data-term="sandboxing"><a href="{{ '/ai/agents-in-action/glossary/' | relative_url }}#term-sandboxing">Sandboxing</a></li>
    <li data-glo-term data-term-group="agents_in_action" data-term="self-preference bias"><a href="{{ '/ai/agents-in-action/glossary/' | relative_url }}#term-self-preference-bias">Self-preference bias</a></li>
    <li data-glo-term data-term-group="agents_in_action" data-term="semantic cache"><a href="{{ '/ai/agents-in-action/glossary/' | relative_url }}#term-semantic-cache">Semantic cache</a></li>
    <li data-glo-term data-term-group="agents_in_action" data-term="semantic memory"><a href="{{ '/ai/agents-in-action/glossary/' | relative_url }}#term-semantic-memory">Semantic memory</a></li>
    <li data-glo-term data-term-group="agents_in_action" data-term="skill.md"><a href="{{ '/ai/agents-in-action/glossary/' | relative_url }}#term-skill-md">SKILL.md</a></li>
    <li data-glo-term data-term-group="agents_in_action" data-term="skills"><a href="{{ '/ai/agents-in-action/glossary/' | relative_url }}#term-skills">Skills</a></li>
    <li data-glo-term data-term-group="agents_in_action" data-term="span"><a href="{{ '/ai/agents-in-action/glossary/' | relative_url }}#term-span">Span</a></li>
    <li data-glo-term data-term-group="agents_in_action" data-term="step budget"><a href="{{ '/ai/agents-in-action/glossary/' | relative_url }}#term-step-budget">Step budget</a></li>
    <li data-glo-term data-term-group="agents_in_action" data-term="streaming"><a href="{{ '/ai/agents-in-action/glossary/' | relative_url }}#term-streaming">Streaming</a></li>
    <li data-glo-term data-term-group="agents_in_action" data-term="swe-bench verified"><a href="{{ '/ai/agents-in-action/glossary/' | relative_url }}#term-swe-bench-verified">SWE-bench Verified</a></li>
    <li data-glo-term data-term-group="agents_in_action" data-term="synthetic data"><a href="{{ '/ai/agents-in-action/glossary/' | relative_url }}#term-synthetic-data">Synthetic data</a></li>
    <li data-glo-term data-term-group="agents_in_action" data-term="temporal graph"><a href="{{ '/ai/agents-in-action/glossary/' | relative_url }}#term-temporal-graph">Temporal graph</a></li>
    <li data-glo-term data-term-group="agents_in_action" data-term="tool schema"><a href="{{ '/ai/agents-in-action/glossary/' | relative_url }}#term-tool-schema">Tool schema</a></li>
    <li data-glo-term data-term-group="agents_in_action" data-term="tool use"><a href="{{ '/ai/agents-in-action/glossary/' | relative_url }}#term-tool-use">Tool use</a></li>
    <li data-glo-term data-term-group="agents_in_action" data-term="tool-set overlap"><a href="{{ '/ai/agents-in-action/glossary/' | relative_url }}#term-tool-set-overlap">Tool-set overlap</a></li>
    <li data-glo-term data-term-group="agents_in_action" data-term="tool_result"><a href="{{ '/ai/agents-in-action/glossary/' | relative_url }}#term-tool-result">tool_result</a></li>
    <li data-glo-term data-term-group="agents_in_action" data-term="tool_use"><a href="{{ '/ai/agents-in-action/glossary/' | relative_url }}#term-tool-use-2">tool_use</a></li>
    <li data-glo-term data-term-group="agents_in_action" data-term="trace"><a href="{{ '/ai/agents-in-action/glossary/' | relative_url }}#term-trace">Trace</a></li>
    <li data-glo-term data-term-group="agents_in_action" data-term="trajectory eval"><a href="{{ '/ai/agents-in-action/glossary/' | relative_url }}#term-trajectory-eval">Trajectory eval</a></li>
    <li data-glo-term data-term-group="agents_in_action" data-term="tree of thoughts"><a href="{{ '/ai/agents-in-action/glossary/' | relative_url }}#term-tree-of-thoughts">Tree of thoughts</a></li>
    <li data-glo-term data-term-group="agents_in_action" data-term="turn detection"><a href="{{ '/ai/agents-in-action/glossary/' | relative_url }}#term-turn-detection">Turn detection</a></li>
    <li data-glo-term data-term-group="agents_in_action" data-term="verbosity bias"><a href="{{ '/ai/agents-in-action/glossary/' | relative_url }}#term-verbosity-bias">Verbosity bias</a></li>
    <li data-glo-term data-term-group="agents_in_action" data-term="workflow"><a href="{{ '/ai/agents-in-action/glossary/' | relative_url }}#term-workflow">Workflow</a></li>
    <li data-glo-term data-term-group="agents_in_action" data-term="working memory"><a href="{{ '/ai/agents-in-action/glossary/' | relative_url }}#term-working-memory">Working memory</a></li>
    <li data-glo-term data-term-group="agents_in_action" data-term="x402"><a href="{{ '/ai/agents-in-action/glossary/' | relative_url }}#term-x402">x402</a></li>
    <li data-glo-term data-term-group="agents_in_action" data-term="τ²-bench"><a href="{{ '/ai/agents-in-action/glossary/' | relative_url }}#term-bench">τ²-bench</a></li>
  </ul>
  <h2 class="era-heading" data-glo-group="generative_media">Generative Media</h2>
  <p class="glossary-group-link" data-glo-group="generative_media"><a href="{{ '/ai/generative-media/glossary/' | relative_url }}">Open the Generative Media glossary</a></p>
  <ul class="glossary-terms" data-glo-list="generative_media">
    <li data-glo-term data-term-group="generative_media" data-term="adaln-zero"><a href="{{ '/ai/generative-media/glossary/' | relative_url }}#term-adaln-zero">AdaLN-Zero</a></li>
    <li data-glo-term data-term-group="generative_media" data-term="aliasing"><a href="{{ '/ai/generative-media/glossary/' | relative_url }}#term-aliasing">Aliasing</a></li>
    <li data-glo-term data-term-group="generative_media" data-term="ancestral sampler"><a href="{{ '/ai/generative-media/glossary/' | relative_url }}#term-ancestral-sampler">Ancestral sampler</a></li>
    <li data-glo-term data-term-group="generative_media" data-term="attention (cross against joint)"><a href="{{ '/ai/generative-media/glossary/' | relative_url }}#term-attention-cross-against-joint">Attention (cross against joint)</a></li>
    <li data-glo-term data-term-group="generative_media" data-term="backbone"><a href="{{ '/ai/generative-media/glossary/' | relative_url }}#term-backbone">Backbone</a></li>
    <li data-glo-term data-term-group="generative_media" data-term="barge-in"><a href="{{ '/ai/generative-media/glossary/' | relative_url }}#term-barge-in">Barge-in</a></li>
    <li data-glo-term data-term-group="generative_media" data-term="bitrate"><a href="{{ '/ai/generative-media/glossary/' | relative_url }}#term-bitrate">Bitrate</a></li>
    <li data-glo-term data-term-group="generative_media" data-term="c2pa"><a href="{{ '/ai/generative-media/glossary/' | relative_url }}#term-c2pa">C2PA</a></li>
    <li data-glo-term data-term-group="generative_media" data-term="causal 3-d vae"><a href="{{ '/ai/generative-media/glossary/' | relative_url }}#term-causal-3-d-vae">Causal 3-D VAE</a></li>
    <li data-glo-term data-term-group="generative_media" data-term="classifier-free guidance (cfg)"><a href="{{ '/ai/generative-media/glossary/' | relative_url }}#term-classifier-free-guidance-cfg">Classifier-free guidance (CFG)</a></li>
    <li data-glo-term data-term-group="generative_media" data-term="clip"><a href="{{ '/ai/generative-media/glossary/' | relative_url }}#term-clip">CLIP</a></li>
    <li data-glo-term data-term-group="generative_media" data-term="clipscore"><a href="{{ '/ai/generative-media/glossary/' | relative_url }}#term-clipscore">CLIPScore</a></li>
    <li data-glo-term data-term-group="generative_media" data-term="codebook"><a href="{{ '/ai/generative-media/glossary/' | relative_url }}#term-codebook">Codebook</a></li>
    <li data-glo-term data-term-group="generative_media" data-term="consistency distillation"><a href="{{ '/ai/generative-media/glossary/' | relative_url }}#term-consistency-distillation">Consistency distillation</a></li>
    <li data-glo-term data-term-group="generative_media" data-term="controlnet"><a href="{{ '/ai/generative-media/glossary/' | relative_url }}#term-controlnet">ControlNet</a></li>
    <li data-glo-term data-term-group="generative_media" data-term="ctc"><a href="{{ '/ai/generative-media/glossary/' | relative_url }}#term-ctc">CTC</a></li>
    <li data-glo-term data-term-group="generative_media" data-term="ddim"><a href="{{ '/ai/generative-media/glossary/' | relative_url }}#term-ddim">DDIM</a></li>
    <li data-glo-term data-term-group="generative_media" data-term="ddpm"><a href="{{ '/ai/generative-media/glossary/' | relative_url }}#term-ddpm">DDPM</a></li>
    <li data-glo-term data-term-group="generative_media" data-term="diffusion"><a href="{{ '/ai/generative-media/glossary/' | relative_url }}#term-diffusion">Diffusion</a></li>
    <li data-glo-term data-term-group="generative_media" data-term="distillation (diffusion)"><a href="{{ '/ai/generative-media/glossary/' | relative_url }}#term-distillation-diffusion">Distillation (diffusion)</a></li>
    <li data-glo-term data-term-group="generative_media" data-term="dit"><a href="{{ '/ai/generative-media/glossary/' | relative_url }}#term-dit">DiT</a></li>
    <li data-glo-term data-term-group="generative_media" data-term="dpm-solver++"><a href="{{ '/ai/generative-media/glossary/' | relative_url }}#term-dpm-solver">DPM-Solver++</a></li>
    <li data-glo-term data-term-group="generative_media" data-term="duplex"><a href="{{ '/ai/generative-media/glossary/' | relative_url }}#term-duplex">Duplex</a></li>
    <li data-glo-term data-term-group="generative_media" data-term="elo"><a href="{{ '/ai/generative-media/glossary/' | relative_url }}#term-elo">Elo</a></li>
    <li data-glo-term data-term-group="generative_media" data-term="epsilon-prediction"><a href="{{ '/ai/generative-media/glossary/' | relative_url }}#term-epsilon-prediction">Epsilon-prediction</a></li>
    <li data-glo-term data-term-group="generative_media" data-term="euler solver"><a href="{{ '/ai/generative-media/glossary/' | relative_url }}#term-euler-solver">Euler solver</a></li>
    <li data-glo-term data-term-group="generative_media" data-term="fid"><a href="{{ '/ai/generative-media/glossary/' | relative_url }}#term-fid">FID</a></li>
    <li data-glo-term data-term-group="generative_media" data-term="flow matching"><a href="{{ '/ai/generative-media/glossary/' | relative_url }}#term-flow-matching">Flow matching</a></li>
    <li data-glo-term data-term-group="generative_media" data-term="frame rate (codec)"><a href="{{ '/ai/generative-media/glossary/' | relative_url }}#term-frame-rate-codec">Frame rate (codec)</a></li>
    <li data-glo-term data-term-group="generative_media" data-term="fvd"><a href="{{ '/ai/generative-media/glossary/' | relative_url }}#term-fvd">FVD</a></li>
    <li data-glo-term data-term-group="generative_media" data-term="gaussian posterior"><a href="{{ '/ai/generative-media/glossary/' | relative_url }}#term-gaussian-posterior">Gaussian posterior</a></li>
    <li data-glo-term data-term-group="generative_media" data-term="genai-arena"><a href="{{ '/ai/generative-media/glossary/' | relative_url }}#term-genai-arena">GenAI-Arena</a></li>
    <li data-glo-term data-term-group="generative_media" data-term="guidance scale"><a href="{{ '/ai/generative-media/glossary/' | relative_url }}#term-guidance-scale">Guidance scale</a></li>
    <li data-glo-term data-term-group="generative_media" data-term="heun solver"><a href="{{ '/ai/generative-media/glossary/' | relative_url }}#term-heun-solver">Heun solver</a></li>
    <li data-glo-term data-term-group="generative_media" data-term="human preference score (hps)"><a href="{{ '/ai/generative-media/glossary/' | relative_url }}#term-human-preference-score-hps">Human Preference Score (HPS)</a></li>
    <li data-glo-term data-term-group="generative_media" data-term="inpainting"><a href="{{ '/ai/generative-media/glossary/' | relative_url }}#term-inpainting">Inpainting</a></li>
    <li data-glo-term data-term-group="generative_media" data-term="ip-adapter"><a href="{{ '/ai/generative-media/glossary/' | relative_url }}#term-ip-adapter">IP-Adapter</a></li>
    <li data-glo-term data-term-group="generative_media" data-term="keyframe conditioning"><a href="{{ '/ai/generative-media/glossary/' | relative_url }}#term-keyframe-conditioning">Keyframe conditioning</a></li>
    <li data-glo-term data-term-group="generative_media" data-term="langevin dynamics"><a href="{{ '/ai/generative-media/glossary/' | relative_url }}#term-langevin-dynamics">Langevin dynamics</a></li>
    <li data-glo-term data-term-group="generative_media" data-term="latent"><a href="{{ '/ai/generative-media/glossary/' | relative_url }}#term-latent">Latent</a></li>
    <li data-glo-term data-term-group="generative_media" data-term="lora"><a href="{{ '/ai/generative-media/glossary/' | relative_url }}#term-lora">LoRA</a></li>
    <li data-glo-term data-term-group="generative_media" data-term="mel scale"><a href="{{ '/ai/generative-media/glossary/' | relative_url }}#term-mel-scale">Mel scale</a></li>
    <li data-glo-term data-term-group="generative_media" data-term="memorisation"><a href="{{ '/ai/generative-media/glossary/' | relative_url }}#term-memorisation">Memorisation</a></li>
    <li data-glo-term data-term-group="generative_media" data-term="noise schedule"><a href="{{ '/ai/generative-media/glossary/' | relative_url }}#term-noise-schedule">Noise schedule</a></li>
    <li data-glo-term data-term-group="generative_media" data-term="nyquist frequency"><a href="{{ '/ai/generative-media/glossary/' | relative_url }}#term-nyquist-frequency">Nyquist frequency</a></li>
    <li data-glo-term data-term-group="generative_media" data-term="ode sampler"><a href="{{ '/ai/generative-media/glossary/' | relative_url }}#term-ode-sampler">ODE sampler</a></li>
    <li data-glo-term data-term-group="generative_media" data-term="one-step generation"><a href="{{ '/ai/generative-media/glossary/' | relative_url }}#term-one-step-generation">One-step generation</a></li>
    <li data-glo-term data-term-group="generative_media" data-term="patchify"><a href="{{ '/ai/generative-media/glossary/' | relative_url }}#term-patchify">Patchify</a></li>
    <li data-glo-term data-term-group="generative_media" data-term="pickscore"><a href="{{ '/ai/generative-media/glossary/' | relative_url }}#term-pickscore">PickScore</a></li>
    <li data-glo-term data-term-group="generative_media" data-term="progressive distillation"><a href="{{ '/ai/generative-media/glossary/' | relative_url }}#term-progressive-distillation">Progressive distillation</a></li>
    <li data-glo-term data-term-group="generative_media" data-term="provenance"><a href="{{ '/ai/generative-media/glossary/' | relative_url }}#term-provenance">Provenance</a></li>
    <li data-glo-term data-term-group="generative_media" data-term="quantization (serving)"><a href="{{ '/ai/generative-media/glossary/' | relative_url }}#term-quantization-serving">Quantization (serving)</a></li>
    <li data-glo-term data-term-group="generative_media" data-term="rectified flow"><a href="{{ '/ai/generative-media/glossary/' | relative_url }}#term-rectified-flow">Rectified flow</a></li>
    <li data-glo-term data-term-group="generative_media" data-term="residual vector quantisation (rvq)"><a href="{{ '/ai/generative-media/glossary/' | relative_url }}#term-residual-vector-quantisation-rvq">Residual vector quantisation (RVQ)</a></li>
    <li data-glo-term data-term-group="generative_media" data-term="rnn-t"><a href="{{ '/ai/generative-media/glossary/' | relative_url }}#term-rnn-t">RNN-T</a></li>
    <li data-glo-term data-term-group="generative_media" data-term="sampler"><a href="{{ '/ai/generative-media/glossary/' | relative_url }}#term-sampler">Sampler</a></li>
    <li data-glo-term data-term-group="generative_media" data-term="score function"><a href="{{ '/ai/generative-media/glossary/' | relative_url }}#term-score-function">Score function</a></li>
    <li data-glo-term data-term-group="generative_media" data-term="sdedit"><a href="{{ '/ai/generative-media/glossary/' | relative_url }}#term-sdedit">SDEdit</a></li>
    <li data-glo-term data-term-group="generative_media" data-term="signal-to-noise ratio (snr)"><a href="{{ '/ai/generative-media/glossary/' | relative_url }}#term-signal-to-noise-ratio-snr">Signal-to-noise ratio (SNR)</a></li>
    <li data-glo-term data-term-group="generative_media" data-term="spatiotemporal patch"><a href="{{ '/ai/generative-media/glossary/' | relative_url }}#term-spatiotemporal-patch">Spatiotemporal patch</a></li>
    <li data-glo-term data-term-group="generative_media" data-term="step caching"><a href="{{ '/ai/generative-media/glossary/' | relative_url }}#term-step-caching">Step caching</a></li>
    <li data-glo-term data-term-group="generative_media" data-term="synthid"><a href="{{ '/ai/generative-media/glossary/' | relative_url }}#term-synthid">SynthID</a></li>
    <li data-glo-term data-term-group="generative_media" data-term="temporal cascade"><a href="{{ '/ai/generative-media/glossary/' | relative_url }}#term-temporal-cascade">Temporal cascade</a></li>
    <li data-glo-term data-term-group="generative_media" data-term="text encoder"><a href="{{ '/ai/generative-media/glossary/' | relative_url }}#term-text-encoder">Text encoder</a></li>
    <li data-glo-term data-term-group="generative_media" data-term="text to speech (tts)"><a href="{{ '/ai/generative-media/glossary/' | relative_url }}#term-text-to-speech-tts">Text to speech (TTS)</a></li>
    <li data-glo-term data-term-group="generative_media" data-term="token rate"><a href="{{ '/ai/generative-media/glossary/' | relative_url }}#term-token-rate">Token rate</a></li>
    <li data-glo-term data-term-group="generative_media" data-term="u-net"><a href="{{ '/ai/generative-media/glossary/' | relative_url }}#term-u-net">U-Net</a></li>
    <li data-glo-term data-term-group="generative_media" data-term="v-prediction"><a href="{{ '/ai/generative-media/glossary/' | relative_url }}#term-v-prediction">v-prediction</a></li>
    <li data-glo-term data-term-group="generative_media" data-term="vae"><a href="{{ '/ai/generative-media/glossary/' | relative_url }}#term-vae">VAE</a></li>
    <li data-glo-term data-term-group="generative_media" data-term="velocity field"><a href="{{ '/ai/generative-media/glossary/' | relative_url }}#term-velocity-field">Velocity field</a></li>
    <li data-glo-term data-term-group="generative_media" data-term="vocoder"><a href="{{ '/ai/generative-media/glossary/' | relative_url }}#term-vocoder">Vocoder</a></li>
    <li data-glo-term data-term-group="generative_media" data-term="voice activity detection (vad)"><a href="{{ '/ai/generative-media/glossary/' | relative_url }}#term-voice-activity-detection-vad">Voice activity detection (VAD)</a></li>
    <li data-glo-term data-term-group="generative_media" data-term="voice cloning"><a href="{{ '/ai/generative-media/glossary/' | relative_url }}#term-voice-cloning">Voice cloning</a></li>
    <li data-glo-term data-term-group="generative_media" data-term="watermark"><a href="{{ '/ai/generative-media/glossary/' | relative_url }}#term-watermark">Watermark</a></li>
    <li data-glo-term data-term-group="generative_media" data-term="world model"><a href="{{ '/ai/generative-media/glossary/' | relative_url }}#term-world-model">World model</a></li>
    <li data-glo-term data-term-group="generative_media" data-term="x0-prediction"><a href="{{ '/ai/generative-media/glossary/' | relative_url }}#term-x0-prediction">x0-prediction</a></li>
    <li data-glo-term data-term-group="generative_media" data-term="zero-shot cloning"><a href="{{ '/ai/generative-media/glossary/' | relative_url }}#term-zero-shot-cloning">Zero-shot cloning</a></li>
  </ul>
  <h2 class="era-heading" data-glo-group="multimodal">Multimodal</h2>
  <p class="glossary-group-link" data-glo-group="multimodal"><a href="{{ '/ai/multimodal/glossary/' | relative_url }}">Open the Multimodal glossary</a></p>
  <ul class="glossary-terms" data-glo-list="multimodal">
    <li data-glo-term data-term-group="multimodal" data-term="action chunk"><a href="{{ '/ai/multimodal/glossary/' | relative_url }}#term-action-chunk">Action chunk</a></li>
    <li data-glo-term data-term-group="multimodal" data-term="action token"><a href="{{ '/ai/multimodal/glossary/' | relative_url }}#term-action-token">Action token</a></li>
    <li data-glo-term data-term-group="multimodal" data-term="anyres"><a href="{{ '/ai/multimodal/glossary/' | relative_url }}#term-anyres">AnyRes</a></li>
    <li data-glo-term data-term-group="multimodal" data-term="attention sink"><a href="{{ '/ai/multimodal/glossary/' | relative_url }}#term-attention-sink">Attention sink</a></li>
    <li data-glo-term data-term-group="multimodal" data-term="bridge"><a href="{{ '/ai/multimodal/glossary/' | relative_url }}#term-bridge">Bridge</a></li>
    <li data-glo-term data-term-group="multimodal" data-term="class token"><a href="{{ '/ai/multimodal/glossary/' | relative_url }}#term-class-token">Class token</a></li>
    <li data-glo-term data-term-group="multimodal" data-term="codebook collapse"><a href="{{ '/ai/multimodal/glossary/' | relative_url }}#term-codebook-collapse">Codebook collapse</a></li>
    <li data-glo-term data-term-group="multimodal" data-term="coordinate token"><a href="{{ '/ai/multimodal/glossary/' | relative_url }}#term-coordinate-token">Coordinate token</a></li>
    <li data-glo-term data-term-group="multimodal" data-term="cross-modal attention"><a href="{{ '/ai/multimodal/glossary/' | relative_url }}#term-cross-modal-attention">Cross-modal attention</a></li>
    <li data-glo-term data-term-group="multimodal" data-term="data mixture"><a href="{{ '/ai/multimodal/glossary/' | relative_url }}#term-data-mixture">Data mixture</a></li>
    <li data-glo-term data-term-group="multimodal" data-term="decode"><a href="{{ '/ai/multimodal/glossary/' | relative_url }}#term-decode">Decode</a></li>
    <li data-glo-term data-term-group="multimodal" data-term="diffusion head"><a href="{{ '/ai/multimodal/glossary/' | relative_url }}#term-diffusion-head">Diffusion head</a></li>
    <li data-glo-term data-term-group="multimodal" data-term="early fusion"><a href="{{ '/ai/multimodal/glossary/' | relative_url }}#term-early-fusion">Early fusion</a></li>
    <li data-glo-term data-term-group="multimodal" data-term="embedding cache"><a href="{{ '/ai/multimodal/glossary/' | relative_url }}#term-embedding-cache">Embedding cache</a></li>
    <li data-glo-term data-term-group="multimodal" data-term="encoder"><a href="{{ '/ai/multimodal/glossary/' | relative_url }}#term-encoder">Encoder</a></li>
    <li data-glo-term data-term-group="multimodal" data-term="encoder disaggregation"><a href="{{ '/ai/multimodal/glossary/' | relative_url }}#term-encoder-disaggregation">Encoder disaggregation</a></li>
    <li data-glo-term data-term-group="multimodal" data-term="flow matching"><a href="{{ '/ai/multimodal/glossary/' | relative_url }}#term-flow-matching">Flow matching</a></li>
    <li data-glo-term data-term-group="multimodal" data-term="fsq"><a href="{{ '/ai/multimodal/glossary/' | relative_url }}#term-fsq">FSQ</a></li>
    <li data-glo-term data-term-group="multimodal" data-term="grounding"><a href="{{ '/ai/multimodal/glossary/' | relative_url }}#term-grounding">Grounding</a></li>
    <li data-glo-term data-term-group="multimodal" data-term="gui grounding"><a href="{{ '/ai/multimodal/glossary/' | relative_url }}#term-gui-grounding">GUI grounding</a></li>
    <li data-glo-term data-term-group="multimodal" data-term="hallucination"><a href="{{ '/ai/multimodal/glossary/' | relative_url }}#term-hallucination">Hallucination</a></li>
    <li data-glo-term data-term-group="multimodal" data-term="image jailbreak"><a href="{{ '/ai/multimodal/glossary/' | relative_url }}#term-image-jailbreak">Image jailbreak</a></li>
    <li data-glo-term data-term-group="multimodal" data-term="image tokens"><a href="{{ '/ai/multimodal/glossary/' | relative_url }}#term-image-tokens">Image tokens</a></li>
    <li data-glo-term data-term-group="multimodal" data-term="inductive bias"><a href="{{ '/ai/multimodal/glossary/' | relative_url }}#term-inductive-bias">Inductive bias</a></li>
    <li data-glo-term data-term-group="multimodal" data-term="infonce"><a href="{{ '/ai/multimodal/glossary/' | relative_url }}#term-infonce">InfoNCE</a></li>
    <li data-glo-term data-term-group="multimodal" data-term="kv cache (multimodal)"><a href="{{ '/ai/multimodal/glossary/' | relative_url }}#term-kv-cache-multimodal">KV cache (multimodal)</a></li>
    <li data-glo-term data-term-group="multimodal" data-term="latent world model"><a href="{{ '/ai/multimodal/glossary/' | relative_url }}#term-latent-world-model">Latent world model</a></li>
    <li data-glo-term data-term-group="multimodal" data-term="masked generation (mar)"><a href="{{ '/ai/multimodal/glossary/' | relative_url }}#term-masked-generation-mar">Masked generation (MAR)</a></li>
    <li data-glo-term data-term-group="multimodal" data-term="merge (2×2)"><a href="{{ '/ai/multimodal/glossary/' | relative_url }}#term-merge-2-2">Merge (2×2)</a></li>
    <li data-glo-term data-term-group="multimodal" data-term="modality embedder"><a href="{{ '/ai/multimodal/glossary/' | relative_url }}#term-modality-embedder">Modality embedder</a></li>
    <li data-glo-term data-term-group="multimodal" data-term="modality-aware experts"><a href="{{ '/ai/multimodal/glossary/' | relative_url }}#term-modality-aware-experts">Modality-aware experts</a></li>
    <li data-glo-term data-term-group="multimodal" data-term="native dynamic resolution"><a href="{{ '/ai/multimodal/glossary/' | relative_url }}#term-native-dynamic-resolution">Native dynamic resolution</a></li>
    <li data-glo-term data-term-group="multimodal" data-term="next-scale (var)"><a href="{{ '/ai/multimodal/glossary/' | relative_url }}#term-next-scale-var">Next-scale (VAR)</a></li>
    <li data-glo-term data-term-group="multimodal" data-term="patchify"><a href="{{ '/ai/multimodal/glossary/' | relative_url }}#term-patchify">Patchify</a></li>
    <li data-glo-term data-term-group="multimodal" data-term="pixel-shuffle"><a href="{{ '/ai/multimodal/glossary/' | relative_url }}#term-pixel-shuffle">Pixel-shuffle</a></li>
    <li data-glo-term data-term-group="multimodal" data-term="position embedding"><a href="{{ '/ai/multimodal/glossary/' | relative_url }}#term-position-embedding">Position embedding</a></li>
    <li data-glo-term data-term-group="multimodal" data-term="prefill"><a href="{{ '/ai/multimodal/glossary/' | relative_url }}#term-prefill">Prefill</a></li>
    <li data-glo-term data-term-group="multimodal" data-term="projector"><a href="{{ '/ai/multimodal/glossary/' | relative_url }}#term-projector">Projector</a></li>
    <li data-glo-term data-term-group="multimodal" data-term="prompt injection"><a href="{{ '/ai/multimodal/glossary/' | relative_url }}#term-prompt-injection">Prompt injection</a></li>
    <li data-glo-term data-term-group="multimodal" data-term="promptable segmentation"><a href="{{ '/ai/multimodal/glossary/' | relative_url }}#term-promptable-segmentation">Promptable segmentation</a></li>
    <li data-glo-term data-term-group="multimodal" data-term="q-former"><a href="{{ '/ai/multimodal/glossary/' | relative_url }}#term-q-former">Q-Former</a></li>
    <li data-glo-term data-term-group="multimodal" data-term="quantisation error"><a href="{{ '/ai/multimodal/glossary/' | relative_url }}#term-quantisation-error">Quantisation error</a></li>
    <li data-glo-term data-term-group="multimodal" data-term="raster order"><a href="{{ '/ai/multimodal/glossary/' | relative_url }}#term-raster-order">Raster order</a></li>
    <li data-glo-term data-term-group="multimodal" data-term="referring expression"><a href="{{ '/ai/multimodal/glossary/' | relative_url }}#term-referring-expression">Referring expression</a></li>
    <li data-glo-term data-term-group="multimodal" data-term="shared embedding space"><a href="{{ '/ai/multimodal/glossary/' | relative_url }}#term-shared-embedding-space">Shared embedding space</a></li>
    <li data-glo-term data-term-group="multimodal" data-term="siglip"><a href="{{ '/ai/multimodal/glossary/' | relative_url }}#term-siglip">SigLIP</a></li>
    <li data-glo-term data-term-group="multimodal" data-term="staged training"><a href="{{ '/ai/multimodal/glossary/' | relative_url }}#term-staged-training">Staged training</a></li>
    <li data-glo-term data-term-group="multimodal" data-term="temperature (contrastive)"><a href="{{ '/ai/multimodal/glossary/' | relative_url }}#term-temperature-contrastive">Temperature (contrastive)</a></li>
    <li data-glo-term data-term-group="multimodal" data-term="token budget"><a href="{{ '/ai/multimodal/glossary/' | relative_url }}#term-token-budget">Token budget</a></li>
    <li data-glo-term data-term-group="multimodal" data-term="token count"><a href="{{ '/ai/multimodal/glossary/' | relative_url }}#term-token-count">Token count</a></li>
    <li data-glo-term data-term-group="multimodal" data-term="unified model"><a href="{{ '/ai/multimodal/glossary/' | relative_url }}#term-unified-model">Unified model</a></li>
    <li data-glo-term data-term-group="multimodal" data-term="vla"><a href="{{ '/ai/multimodal/glossary/' | relative_url }}#term-vla">VLA</a></li>
    <li data-glo-term data-term-group="multimodal" data-term="vq-vae"><a href="{{ '/ai/multimodal/glossary/' | relative_url }}#term-vq-vae">VQ-VAE</a></li>
    <li data-glo-term data-term-group="multimodal" data-term="zero-shot classification"><a href="{{ '/ai/multimodal/glossary/' | relative_url }}#term-zero-shot-classification">Zero-shot classification</a></li>
  </ul>
  <h2 class="era-heading" data-glo-group="linear_algebra">Linear Algebra</h2>
  <p class="glossary-group-link" data-glo-group="linear_algebra"><a href="{{ '/math/linear-algebra/glossary/' | relative_url }}">Open the Linear Algebra glossary</a></p>
  <ul class="glossary-terms" data-glo-list="linear_algebra">
    <li data-glo-term data-term-group="linear_algebra" data-term="angle"><a href="{{ '/math/linear-algebra/glossary/' | relative_url }}#term-angle">Angle</a></li>
    <li data-glo-term data-term-group="linear_algebra" data-term="attention"><a href="{{ '/math/linear-algebra/glossary/' | relative_url }}#term-attention">Attention</a></li>
    <li data-glo-term data-term-group="linear_algebra" data-term="basis"><a href="{{ '/math/linear-algebra/glossary/' | relative_url }}#term-basis">Basis</a></li>
    <li data-glo-term data-term-group="linear_algebra" data-term="characteristic polynomial"><a href="{{ '/math/linear-algebra/glossary/' | relative_url }}#term-characteristic">Characteristic polynomial</a></li>
    <li data-glo-term data-term-group="linear_algebra" data-term="column"><a href="{{ '/math/linear-algebra/glossary/' | relative_url }}#term-column">Column</a></li>
    <li data-glo-term data-term-group="linear_algebra" data-term="column space"><a href="{{ '/math/linear-algebra/glossary/' | relative_url }}#term-colspace">Column space</a></li>
    <li data-glo-term data-term-group="linear_algebra" data-term="composition"><a href="{{ '/math/linear-algebra/glossary/' | relative_url }}#term-composition">Composition</a></li>
    <li data-glo-term data-term-group="linear_algebra" data-term="condition number"><a href="{{ '/math/linear-algebra/glossary/' | relative_url }}#term-condition">Condition number</a></li>
    <li data-glo-term data-term-group="linear_algebra" data-term="cosine similarity"><a href="{{ '/math/linear-algebra/glossary/' | relative_url }}#term-cosine">Cosine similarity</a></li>
    <li data-glo-term data-term-group="linear_algebra" data-term="covariance matrix"><a href="{{ '/math/linear-algebra/glossary/' | relative_url }}#term-covariance">Covariance matrix</a></li>
    <li data-glo-term data-term-group="linear_algebra" data-term="cross product"><a href="{{ '/math/linear-algebra/glossary/' | relative_url }}#term-cross">Cross product</a></li>
    <li data-glo-term data-term-group="linear_algebra" data-term="determinant"><a href="{{ '/math/linear-algebra/glossary/' | relative_url }}#term-determinant">Determinant</a></li>
    <li data-glo-term data-term-group="linear_algebra" data-term="diagonalization"><a href="{{ '/math/linear-algebra/glossary/' | relative_url }}#term-diagonalization">Diagonalization</a></li>
    <li data-glo-term data-term-group="linear_algebra" data-term="dimension"><a href="{{ '/math/linear-algebra/glossary/' | relative_url }}#term-dimension">Dimension</a></li>
    <li data-glo-term data-term-group="linear_algebra" data-term="dot product"><a href="{{ '/math/linear-algebra/glossary/' | relative_url }}#term-dot">Dot product</a></li>
    <li data-glo-term data-term-group="linear_algebra" data-term="eigenvalue"><a href="{{ '/math/linear-algebra/glossary/' | relative_url }}#term-eigenvalue">Eigenvalue</a></li>
    <li data-glo-term data-term-group="linear_algebra" data-term="eigenvector"><a href="{{ '/math/linear-algebra/glossary/' | relative_url }}#term-eigenvector">Eigenvector</a></li>
    <li data-glo-term data-term-group="linear_algebra" data-term="exponential map"><a href="{{ '/math/linear-algebra/glossary/' | relative_url }}#term-exponential">Exponential map</a></li>
    <li data-glo-term data-term-group="linear_algebra" data-term="gaussian elimination"><a href="{{ '/math/linear-algebra/glossary/' | relative_url }}#term-gaussian">Gaussian elimination</a></li>
    <li data-glo-term data-term-group="linear_algebra" data-term="gauss–newton"><a href="{{ '/math/linear-algebra/glossary/' | relative_url }}#term-gaussnewton">Gauss–Newton</a></li>
    <li data-glo-term data-term-group="linear_algebra" data-term="gimbal lock"><a href="{{ '/math/linear-algebra/glossary/' | relative_url }}#term-gimbal">Gimbal lock</a></li>
    <li data-glo-term data-term-group="linear_algebra" data-term="gram–schmidt"><a href="{{ '/math/linear-algebra/glossary/' | relative_url }}#term-gram">Gram–Schmidt</a></li>
    <li data-glo-term data-term-group="linear_algebra" data-term="hessian"><a href="{{ '/math/linear-algebra/glossary/' | relative_url }}#term-hessian">Hessian</a></li>
    <li data-glo-term data-term-group="linear_algebra" data-term="identity"><a href="{{ '/math/linear-algebra/glossary/' | relative_url }}#term-identity">Identity</a></li>
    <li data-glo-term data-term-group="linear_algebra" data-term="inverse"><a href="{{ '/math/linear-algebra/glossary/' | relative_url }}#term-inverse">Inverse</a></li>
    <li data-glo-term data-term-group="linear_algebra" data-term="jacobian"><a href="{{ '/math/linear-algebra/glossary/' | relative_url }}#term-jacobian">Jacobian</a></li>
    <li data-glo-term data-term-group="linear_algebra" data-term="kv cache"><a href="{{ '/math/linear-algebra/glossary/' | relative_url }}#term-kvcache">KV cache</a></li>
    <li data-glo-term data-term-group="linear_algebra" data-term="least squares"><a href="{{ '/math/linear-algebra/glossary/' | relative_url }}#term-leastsquares">Least squares</a></li>
    <li data-glo-term data-term-group="linear_algebra" data-term="least-norm solution"><a href="{{ '/math/linear-algebra/glossary/' | relative_url }}#term-leastnorm">Least-norm solution</a></li>
    <li data-glo-term data-term-group="linear_algebra" data-term="left null space"><a href="{{ '/math/linear-algebra/glossary/' | relative_url }}#term-leftnull">Left null space</a></li>
    <li data-glo-term data-term-group="linear_algebra" data-term="linear combination"><a href="{{ '/math/linear-algebra/glossary/' | relative_url }}#term-linearcombination">Linear combination</a></li>
    <li data-glo-term data-term-group="linear_algebra" data-term="linear independence"><a href="{{ '/math/linear-algebra/glossary/' | relative_url }}#term-independence">Linear independence</a></li>
    <li data-glo-term data-term-group="linear_algebra" data-term="linear transformation"><a href="{{ '/math/linear-algebra/glossary/' | relative_url }}#term-lineartransform">Linear transformation</a></li>
    <li data-glo-term data-term-group="linear_algebra" data-term="lora"><a href="{{ '/math/linear-algebra/glossary/' | relative_url }}#term-lora">LoRA</a></li>
    <li data-glo-term data-term-group="linear_algebra" data-term="low-rank update"><a href="{{ '/math/linear-algebra/glossary/' | relative_url }}#term-lowrank">Low-rank update</a></li>
    <li data-glo-term data-term-group="linear_algebra" data-term="lu"><a href="{{ '/math/linear-algebra/glossary/' | relative_url }}#term-lu">LU</a></li>
    <li data-glo-term data-term-group="linear_algebra" data-term="markov chain"><a href="{{ '/math/linear-algebra/glossary/' | relative_url }}#term-markov">Markov chain</a></li>
    <li data-glo-term data-term-group="linear_algebra" data-term="matrix"><a href="{{ '/math/linear-algebra/glossary/' | relative_url }}#term-matrix">Matrix</a></li>
    <li data-glo-term data-term-group="linear_algebra" data-term="moore–penrose pseudoinverse"><a href="{{ '/math/linear-algebra/glossary/' | relative_url }}#term-moorepenrose">Moore–Penrose pseudoinverse</a></li>
    <li data-glo-term data-term-group="linear_algebra" data-term="norm"><a href="{{ '/math/linear-algebra/glossary/' | relative_url }}#term-norm">Norm</a></li>
    <li data-glo-term data-term-group="linear_algebra" data-term="normal equations"><a href="{{ '/math/linear-algebra/glossary/' | relative_url }}#term-normal">Normal equations</a></li>
    <li data-glo-term data-term-group="linear_algebra" data-term="null space"><a href="{{ '/math/linear-algebra/glossary/' | relative_url }}#term-nullspace">Null space</a></li>
    <li data-glo-term data-term-group="linear_algebra" data-term="nullity"><a href="{{ '/math/linear-algebra/glossary/' | relative_url }}#term-nullity">Nullity</a></li>
    <li data-glo-term data-term-group="linear_algebra" data-term="orientation"><a href="{{ '/math/linear-algebra/glossary/' | relative_url }}#term-orientation">Orientation</a></li>
    <li data-glo-term data-term-group="linear_algebra" data-term="orthogonal"><a href="{{ '/math/linear-algebra/glossary/' | relative_url }}#term-orthogonal">Orthogonal</a></li>
    <li data-glo-term data-term-group="linear_algebra" data-term="orthonormal"><a href="{{ '/math/linear-algebra/glossary/' | relative_url }}#term-orthonormal">Orthonormal</a></li>
    <li data-glo-term data-term-group="linear_algebra" data-term="outer product"><a href="{{ '/math/linear-algebra/glossary/' | relative_url }}#term-outer">Outer product</a></li>
    <li data-glo-term data-term-group="linear_algebra" data-term="pca"><a href="{{ '/math/linear-algebra/glossary/' | relative_url }}#term-pca">PCA</a></li>
    <li data-glo-term data-term-group="linear_algebra" data-term="pivot"><a href="{{ '/math/linear-algebra/glossary/' | relative_url }}#term-pivot">Pivot</a></li>
    <li data-glo-term data-term-group="linear_algebra" data-term="positive definite"><a href="{{ '/math/linear-algebra/glossary/' | relative_url }}#term-positivedefinite">Positive definite</a></li>
    <li data-glo-term data-term-group="linear_algebra" data-term="projection"><a href="{{ '/math/linear-algebra/glossary/' | relative_url }}#term-projection">Projection</a></li>
    <li data-glo-term data-term-group="linear_algebra" data-term="pseudoinverse"><a href="{{ '/math/linear-algebra/glossary/' | relative_url }}#term-pseudoinverse">Pseudoinverse</a></li>
    <li data-glo-term data-term-group="linear_algebra" data-term="qr"><a href="{{ '/math/linear-algebra/glossary/' | relative_url }}#term-qr">QR</a></li>
    <li data-glo-term data-term-group="linear_algebra" data-term="quadratic form"><a href="{{ '/math/linear-algebra/glossary/' | relative_url }}#term-quadraticform">Quadratic form</a></li>
    <li data-glo-term data-term-group="linear_algebra" data-term="quaternion"><a href="{{ '/math/linear-algebra/glossary/' | relative_url }}#term-quaternion">Quaternion</a></li>
    <li data-glo-term data-term-group="linear_algebra" data-term="rank"><a href="{{ '/math/linear-algebra/glossary/' | relative_url }}#term-rank">Rank</a></li>
    <li data-glo-term data-term-group="linear_algebra" data-term="rank-k approximation"><a href="{{ '/math/linear-algebra/glossary/' | relative_url }}#term-rankk">Rank-k approximation</a></li>
    <li data-glo-term data-term-group="linear_algebra" data-term="residual"><a href="{{ '/math/linear-algebra/glossary/' | relative_url }}#term-residual">Residual</a></li>
    <li data-glo-term data-term-group="linear_algebra" data-term="rotation"><a href="{{ '/math/linear-algebra/glossary/' | relative_url }}#term-rotation">Rotation</a></li>
    <li data-glo-term data-term-group="linear_algebra" data-term="row"><a href="{{ '/math/linear-algebra/glossary/' | relative_url }}#term-row">Row</a></li>
    <li data-glo-term data-term-group="linear_algebra" data-term="row echelon form"><a href="{{ '/math/linear-algebra/glossary/' | relative_url }}#term-rowechelon">Row echelon form</a></li>
    <li data-glo-term data-term-group="linear_algebra" data-term="row space"><a href="{{ '/math/linear-algebra/glossary/' | relative_url }}#term-rowspace">Row space</a></li>
    <li data-glo-term data-term-group="linear_algebra" data-term="scalar"><a href="{{ '/math/linear-algebra/glossary/' | relative_url }}#term-scalar">Scalar</a></li>
    <li data-glo-term data-term-group="linear_algebra" data-term="singular"><a href="{{ '/math/linear-algebra/glossary/' | relative_url }}#term-singular">Singular</a></li>
    <li data-glo-term data-term-group="linear_algebra" data-term="singular value"><a href="{{ '/math/linear-algebra/glossary/' | relative_url }}#term-singularvalue">Singular value</a></li>
    <li data-glo-term data-term-group="linear_algebra" data-term="singular vector"><a href="{{ '/math/linear-algebra/glossary/' | relative_url }}#term-singularvector">Singular vector</a></li>
    <li data-glo-term data-term-group="linear_algebra" data-term="skew-symmetric"><a href="{{ '/math/linear-algebra/glossary/' | relative_url }}#term-skew">Skew-symmetric</a></li>
    <li data-glo-term data-term-group="linear_algebra" data-term="so(3)"><a href="{{ '/math/linear-algebra/glossary/' | relative_url }}#term-so3">SO(3)</a></li>
    <li data-glo-term data-term-group="linear_algebra" data-term="softmax"><a href="{{ '/math/linear-algebra/glossary/' | relative_url }}#term-softmax">Softmax</a></li>
    <li data-glo-term data-term-group="linear_algebra" data-term="span"><a href="{{ '/math/linear-algebra/glossary/' | relative_url }}#term-span">Span</a></li>
    <li data-glo-term data-term-group="linear_algebra" data-term="spectral theorem"><a href="{{ '/math/linear-algebra/glossary/' | relative_url }}#term-spectral">Spectral theorem</a></li>
    <li data-glo-term data-term-group="linear_algebra" data-term="stationary distribution"><a href="{{ '/math/linear-algebra/glossary/' | relative_url }}#term-stationary">Stationary distribution</a></li>
    <li data-glo-term data-term-group="linear_algebra" data-term="subspace"><a href="{{ '/math/linear-algebra/glossary/' | relative_url }}#term-subspace">Subspace</a></li>
    <li data-glo-term data-term-group="linear_algebra" data-term="svd"><a href="{{ '/math/linear-algebra/glossary/' | relative_url }}#term-svd">SVD</a></li>
    <li data-glo-term data-term-group="linear_algebra" data-term="symmetric matrix"><a href="{{ '/math/linear-algebra/glossary/' | relative_url }}#term-symmetric">Symmetric matrix</a></li>
    <li data-glo-term data-term-group="linear_algebra" data-term="trace"><a href="{{ '/math/linear-algebra/glossary/' | relative_url }}#term-trace">Trace</a></li>
    <li data-glo-term data-term-group="linear_algebra" data-term="transpose"><a href="{{ '/math/linear-algebra/glossary/' | relative_url }}#term-transpose">Transpose</a></li>
    <li data-glo-term data-term-group="linear_algebra" data-term="unit vector"><a href="{{ '/math/linear-algebra/glossary/' | relative_url }}#term-unit">Unit vector</a></li>
    <li data-glo-term data-term-group="linear_algebra" data-term="vector"><a href="{{ '/math/linear-algebra/glossary/' | relative_url }}#term-vector">Vector</a></li>
    <li data-glo-term data-term-group="linear_algebra" data-term="vector space"><a href="{{ '/math/linear-algebra/glossary/' | relative_url }}#term-vectorspace">Vector space</a></li>
  </ul>
  <h2 class="era-heading" data-glo-group="statistics">Statistics</h2>
  <p class="glossary-group-link" data-glo-group="statistics"><a href="{{ '/math/statistics/glossary/' | relative_url }}">Open the Statistics glossary</a></p>
  <ul class="glossary-terms" data-glo-list="statistics">
    <li data-glo-term data-term-group="statistics" data-term="a/b test"><a href="{{ '/math/statistics/glossary/' | relative_url }}#term-a-b-test">A/B test</a></li>
    <li data-glo-term data-term-group="statistics" data-term="alternative hypothesis"><a href="{{ '/math/statistics/glossary/' | relative_url }}#term-alternative-hypothesis">Alternative hypothesis</a></li>
    <li data-glo-term data-term-group="statistics" data-term="ate"><a href="{{ '/math/statistics/glossary/' | relative_url }}#term-ate">ATE</a></li>
    <li data-glo-term data-term-group="statistics" data-term="autocorrelation"><a href="{{ '/math/statistics/glossary/' | relative_url }}#term-autocorrelation">Autocorrelation</a></li>
    <li data-glo-term data-term-group="statistics" data-term="bayes filter"><a href="{{ '/math/statistics/glossary/' | relative_url }}#term-bayes-filter">Bayes filter</a></li>
    <li data-glo-term data-term-group="statistics" data-term="bayes' rule"><a href="{{ '/math/statistics/glossary/' | relative_url }}#term-bayes-rule">Bayes' rule</a></li>
    <li data-glo-term data-term-group="statistics" data-term="bias"><a href="{{ '/math/statistics/glossary/' | relative_url }}#term-bias">Bias</a></li>
    <li data-glo-term data-term-group="statistics" data-term="bias–variance"><a href="{{ '/math/statistics/glossary/' | relative_url }}#term-bias-variance">Bias–variance</a></li>
    <li data-glo-term data-term-group="statistics" data-term="bic"><a href="{{ '/math/statistics/glossary/' | relative_url }}#term-bic">BIC</a></li>
    <li data-glo-term data-term-group="statistics" data-term="bootstrap"><a href="{{ '/math/statistics/glossary/' | relative_url }}#term-bootstrap">Bootstrap</a></li>
    <li data-glo-term data-term-group="statistics" data-term="brier score"><a href="{{ '/math/statistics/glossary/' | relative_url }}#term-brier-score">Brier score</a></li>
    <li data-glo-term data-term-group="statistics" data-term="calibration"><a href="{{ '/math/statistics/glossary/' | relative_url }}#term-calibration">Calibration</a></li>
    <li data-glo-term data-term-group="statistics" data-term="central limit theorem"><a href="{{ '/math/statistics/glossary/' | relative_url }}#term-central-limit-theorem">Central limit theorem</a></li>
    <li data-glo-term data-term-group="statistics" data-term="collider"><a href="{{ '/math/statistics/glossary/' | relative_url }}#term-collider">Collider</a></li>
    <li data-glo-term data-term-group="statistics" data-term="conditional distribution"><a href="{{ '/math/statistics/glossary/' | relative_url }}#term-conditional-distribution">Conditional distribution</a></li>
    <li data-glo-term data-term-group="statistics" data-term="confidence interval"><a href="{{ '/math/statistics/glossary/' | relative_url }}#term-confidence-interval">Confidence interval</a></li>
    <li data-glo-term data-term-group="statistics" data-term="confounder"><a href="{{ '/math/statistics/glossary/' | relative_url }}#term-confounder">Confounder</a></li>
    <li data-glo-term data-term-group="statistics" data-term="conjugate prior"><a href="{{ '/math/statistics/glossary/' | relative_url }}#term-conjugate-prior">Conjugate prior</a></li>
    <li data-glo-term data-term-group="statistics" data-term="consistency"><a href="{{ '/math/statistics/glossary/' | relative_url }}#term-consistency">Consistency</a></li>
    <li data-glo-term data-term-group="statistics" data-term="convolution"><a href="{{ '/math/statistics/glossary/' | relative_url }}#term-convolution">Convolution</a></li>
    <li data-glo-term data-term-group="statistics" data-term="correlation"><a href="{{ '/math/statistics/glossary/' | relative_url }}#term-correlation">Correlation</a></li>
    <li data-glo-term data-term-group="statistics" data-term="covariance"><a href="{{ '/math/statistics/glossary/' | relative_url }}#term-covariance">Covariance</a></li>
    <li data-glo-term data-term-group="statistics" data-term="coverage"><a href="{{ '/math/statistics/glossary/' | relative_url }}#term-coverage">Coverage</a></li>
    <li data-glo-term data-term-group="statistics" data-term="cramér–rao bound"><a href="{{ '/math/statistics/glossary/' | relative_url }}#term-cram-r-rao-bound">Cramér–Rao bound</a></li>
    <li data-glo-term data-term-group="statistics" data-term="credible interval"><a href="{{ '/math/statistics/glossary/' | relative_url }}#term-credible-interval">Credible interval</a></li>
    <li data-glo-term data-term-group="statistics" data-term="cross-validation"><a href="{{ '/math/statistics/glossary/' | relative_url }}#term-cross-validation">Cross-validation</a></li>
    <li data-glo-term data-term-group="statistics" data-term="dag"><a href="{{ '/math/statistics/glossary/' | relative_url }}#term-dag">DAG</a></li>
    <li data-glo-term data-term-group="statistics" data-term="decision theory"><a href="{{ '/math/statistics/glossary/' | relative_url }}#term-decision-theory">Decision theory</a></li>
    <li data-glo-term data-term-group="statistics" data-term="deprivation"><a href="{{ '/math/statistics/glossary/' | relative_url }}#term-deprivation">Deprivation</a></li>
    <li data-glo-term data-term-group="statistics" data-term="difference-in-differences"><a href="{{ '/math/statistics/glossary/' | relative_url }}#term-difference-in-differences">Difference-in-differences</a></li>
    <li data-glo-term data-term-group="statistics" data-term="ecdf"><a href="{{ '/math/statistics/glossary/' | relative_url }}#term-ecdf">ECDF</a></li>
    <li data-glo-term data-term-group="statistics" data-term="effective sample size"><a href="{{ '/math/statistics/glossary/' | relative_url }}#term-effective-sample-size">Effective sample size</a></li>
    <li data-glo-term data-term-group="statistics" data-term="efficiency"><a href="{{ '/math/statistics/glossary/' | relative_url }}#term-efficiency">Efficiency</a></li>
    <li data-glo-term data-term-group="statistics" data-term="ekf"><a href="{{ '/math/statistics/glossary/' | relative_url }}#term-ekf">EKF</a></li>
    <li data-glo-term data-term-group="statistics" data-term="estimator"><a href="{{ '/math/statistics/glossary/' | relative_url }}#term-estimator">Estimator</a></li>
    <li data-glo-term data-term-group="statistics" data-term="f distribution"><a href="{{ '/math/statistics/glossary/' | relative_url }}#term-f-distribution">F distribution</a></li>
    <li data-glo-term data-term-group="statistics" data-term="false discovery rate"><a href="{{ '/math/statistics/glossary/' | relative_url }}#term-false-discovery-rate">False discovery rate</a></li>
    <li data-glo-term data-term-group="statistics" data-term="family-wise error rate"><a href="{{ '/math/statistics/glossary/' | relative_url }}#term-family-wise-error-rate">Family-wise error rate</a></li>
    <li data-glo-term data-term-group="statistics" data-term="fisher information"><a href="{{ '/math/statistics/glossary/' | relative_url }}#term-fisher-information">Fisher information</a></li>
    <li data-glo-term data-term-group="statistics" data-term="gaussian"><a href="{{ '/math/statistics/glossary/' | relative_url }}#term-gaussian">Gaussian</a></li>
    <li data-glo-term data-term-group="statistics" data-term="gaussian fusion"><a href="{{ '/math/statistics/glossary/' | relative_url }}#term-gaussian-fusion">Gaussian fusion</a></li>
    <li data-glo-term data-term-group="statistics" data-term="gibbs sampling"><a href="{{ '/math/statistics/glossary/' | relative_url }}#term-gibbs-sampling">Gibbs sampling</a></li>
    <li data-glo-term data-term-group="statistics" data-term="histogram"><a href="{{ '/math/statistics/glossary/' | relative_url }}#term-histogram">Histogram</a></li>
    <li data-glo-term data-term-group="statistics" data-term="histogram filter"><a href="{{ '/math/statistics/glossary/' | relative_url }}#term-histogram-filter">Histogram filter</a></li>
    <li data-glo-term data-term-group="statistics" data-term="hpd interval"><a href="{{ '/math/statistics/glossary/' | relative_url }}#term-hpd-interval">HPD interval</a></li>
    <li data-glo-term data-term-group="statistics" data-term="i.i.d."><a href="{{ '/math/statistics/glossary/' | relative_url }}#term-i-i-d">i.i.d.</a></li>
    <li data-glo-term data-term-group="statistics" data-term="ignorability"><a href="{{ '/math/statistics/glossary/' | relative_url }}#term-ignorability">Ignorability</a></li>
    <li data-glo-term data-term-group="statistics" data-term="ipw"><a href="{{ '/math/statistics/glossary/' | relative_url }}#term-ipw">IPW</a></li>
    <li data-glo-term data-term-group="statistics" data-term="iqr"><a href="{{ '/math/statistics/glossary/' | relative_url }}#term-iqr">IQR</a></li>
    <li data-glo-term data-term-group="statistics" data-term="kalman filter"><a href="{{ '/math/statistics/glossary/' | relative_url }}#term-kalman-filter">Kalman filter</a></li>
    <li data-glo-term data-term-group="statistics" data-term="kde"><a href="{{ '/math/statistics/glossary/' | relative_url }}#term-kde">KDE</a></li>
    <li data-glo-term data-term-group="statistics" data-term="laplace approximation"><a href="{{ '/math/statistics/glossary/' | relative_url }}#term-laplace-approximation">Laplace approximation</a></li>
    <li data-glo-term data-term-group="statistics" data-term="lasso"><a href="{{ '/math/statistics/glossary/' | relative_url }}#term-lasso">Lasso</a></li>
    <li data-glo-term data-term-group="statistics" data-term="likelihood"><a href="{{ '/math/statistics/glossary/' | relative_url }}#term-likelihood">Likelihood</a></li>
    <li data-glo-term data-term-group="statistics" data-term="likelihood ratio"><a href="{{ '/math/statistics/glossary/' | relative_url }}#term-likelihood-ratio">Likelihood ratio</a></li>
    <li data-glo-term data-term-group="statistics" data-term="log-loss"><a href="{{ '/math/statistics/glossary/' | relative_url }}#term-log-loss">Log-loss</a></li>
    <li data-glo-term data-term-group="statistics" data-term="loss function"><a href="{{ '/math/statistics/glossary/' | relative_url }}#term-loss-function">Loss function</a></li>
    <li data-glo-term data-term-group="statistics" data-term="map"><a href="{{ '/math/statistics/glossary/' | relative_url }}#term-map">MAP</a></li>
    <li data-glo-term data-term-group="statistics" data-term="marginal distribution"><a href="{{ '/math/statistics/glossary/' | relative_url }}#term-marginal-distribution">Marginal distribution</a></li>
    <li data-glo-term data-term-group="statistics" data-term="matching"><a href="{{ '/math/statistics/glossary/' | relative_url }}#term-matching">Matching</a></li>
    <li data-glo-term data-term-group="statistics" data-term="mcl"><a href="{{ '/math/statistics/glossary/' | relative_url }}#term-mcl">MCL</a></li>
    <li data-glo-term data-term-group="statistics" data-term="mcmc"><a href="{{ '/math/statistics/glossary/' | relative_url }}#term-mcmc">MCMC</a></li>
    <li data-glo-term data-term-group="statistics" data-term="mean squared error"><a href="{{ '/math/statistics/glossary/' | relative_url }}#term-mean-squared-error">Mean squared error</a></li>
    <li data-glo-term data-term-group="statistics" data-term="median"><a href="{{ '/math/statistics/glossary/' | relative_url }}#term-median">Median</a></li>
    <li data-glo-term data-term-group="statistics" data-term="metropolis–hastings"><a href="{{ '/math/statistics/glossary/' | relative_url }}#term-metropolis-hastings">Metropolis–Hastings</a></li>
    <li data-glo-term data-term-group="statistics" data-term="mle"><a href="{{ '/math/statistics/glossary/' | relative_url }}#term-mle">MLE</a></li>
    <li data-glo-term data-term-group="statistics" data-term="multivariate gaussian"><a href="{{ '/math/statistics/glossary/' | relative_url }}#term-multivariate-gaussian">Multivariate Gaussian</a></li>
    <li data-glo-term data-term-group="statistics" data-term="null distribution"><a href="{{ '/math/statistics/glossary/' | relative_url }}#term-null-distribution">Null distribution</a></li>
    <li data-glo-term data-term-group="statistics" data-term="null hypothesis"><a href="{{ '/math/statistics/glossary/' | relative_url }}#term-null-hypothesis">Null hypothesis</a></li>
    <li data-glo-term data-term-group="statistics" data-term="optimism"><a href="{{ '/math/statistics/glossary/' | relative_url }}#term-optimism">Optimism</a></li>
    <li data-glo-term data-term-group="statistics" data-term="outlier"><a href="{{ '/math/statistics/glossary/' | relative_url }}#term-outlier">Outlier</a></li>
    <li data-glo-term data-term-group="statistics" data-term="overfitting"><a href="{{ '/math/statistics/glossary/' | relative_url }}#term-overfitting">Overfitting</a></li>
    <li data-glo-term data-term-group="statistics" data-term="p-hacking"><a href="{{ '/math/statistics/glossary/' | relative_url }}#term-p-hacking">p-hacking</a></li>
    <li data-glo-term data-term-group="statistics" data-term="p-value"><a href="{{ '/math/statistics/glossary/' | relative_url }}#term-p-value">p-value</a></li>
    <li data-glo-term data-term-group="statistics" data-term="parameter"><a href="{{ '/math/statistics/glossary/' | relative_url }}#term-parameter">Parameter</a></li>
    <li data-glo-term data-term-group="statistics" data-term="particle filter"><a href="{{ '/math/statistics/glossary/' | relative_url }}#term-particle-filter">Particle filter</a></li>
    <li data-glo-term data-term-group="statistics" data-term="permutation test"><a href="{{ '/math/statistics/glossary/' | relative_url }}#term-permutation-test">Permutation test</a></li>
    <li data-glo-term data-term-group="statistics" data-term="posterior"><a href="{{ '/math/statistics/glossary/' | relative_url }}#term-posterior">Posterior</a></li>
    <li data-glo-term data-term-group="statistics" data-term="power"><a href="{{ '/math/statistics/glossary/' | relative_url }}#term-power">Power</a></li>
    <li data-glo-term data-term-group="statistics" data-term="precision and recall"><a href="{{ '/math/statistics/glossary/' | relative_url }}#term-precision-and-recall">Precision and recall</a></li>
    <li data-glo-term data-term-group="statistics" data-term="predictive interval"><a href="{{ '/math/statistics/glossary/' | relative_url }}#term-predictive-interval">Predictive interval</a></li>
    <li data-glo-term data-term-group="statistics" data-term="prior"><a href="{{ '/math/statistics/glossary/' | relative_url }}#term-prior">Prior</a></li>
    <li data-glo-term data-term-group="statistics" data-term="propensity score"><a href="{{ '/math/statistics/glossary/' | relative_url }}#term-propensity-score">Propensity score</a></li>
    <li data-glo-term data-term-group="statistics" data-term="quantile"><a href="{{ '/math/statistics/glossary/' | relative_url }}#term-quantile">Quantile</a></li>
    <li data-glo-term data-term-group="statistics" data-term="r-hat"><a href="{{ '/math/statistics/glossary/' | relative_url }}#term-r-hat">R-hat</a></li>
    <li data-glo-term data-term-group="statistics" data-term="random variable"><a href="{{ '/math/statistics/glossary/' | relative_url }}#term-random-variable">Random variable</a></li>
    <li data-glo-term data-term-group="statistics" data-term="randomization"><a href="{{ '/math/statistics/glossary/' | relative_url }}#term-randomization">Randomization</a></li>
    <li data-glo-term data-term-group="statistics" data-term="regression"><a href="{{ '/math/statistics/glossary/' | relative_url }}#term-regression">Regression</a></li>
    <li data-glo-term data-term-group="statistics" data-term="regularization"><a href="{{ '/math/statistics/glossary/' | relative_url }}#term-regularization">Regularization</a></li>
    <li data-glo-term data-term-group="statistics" data-term="residual"><a href="{{ '/math/statistics/glossary/' | relative_url }}#term-residual">Residual</a></li>
    <li data-glo-term data-term-group="statistics" data-term="ridge"><a href="{{ '/math/statistics/glossary/' | relative_url }}#term-ridge">Ridge</a></li>
    <li data-glo-term data-term-group="statistics" data-term="roc / auc"><a href="{{ '/math/statistics/glossary/' | relative_url }}#term-roc-auc">ROC / AUC</a></li>
    <li data-glo-term data-term-group="statistics" data-term="sample"><a href="{{ '/math/statistics/glossary/' | relative_url }}#term-sample">Sample</a></li>
    <li data-glo-term data-term-group="statistics" data-term="sampling distribution"><a href="{{ '/math/statistics/glossary/' | relative_url }}#term-sampling-distribution">Sampling distribution</a></li>
    <li data-glo-term data-term-group="statistics" data-term="schur complement"><a href="{{ '/math/statistics/glossary/' | relative_url }}#term-schur-complement">Schur complement</a></li>
    <li data-glo-term data-term-group="statistics" data-term="score function"><a href="{{ '/math/statistics/glossary/' | relative_url }}#term-score-function">Score function</a></li>
    <li data-glo-term data-term-group="statistics" data-term="sequential testing"><a href="{{ '/math/statistics/glossary/' | relative_url }}#term-sequential-testing">Sequential testing</a></li>
    <li data-glo-term data-term-group="statistics" data-term="significance level"><a href="{{ '/math/statistics/glossary/' | relative_url }}#term-significance-level">Significance level</a></li>
    <li data-glo-term data-term-group="statistics" data-term="simpson's paradox"><a href="{{ '/math/statistics/glossary/' | relative_url }}#term-simpson-s-paradox">Simpson's paradox</a></li>
    <li data-glo-term data-term-group="statistics" data-term="skewness"><a href="{{ '/math/statistics/glossary/' | relative_url }}#term-skewness">Skewness</a></li>
    <li data-glo-term data-term-group="statistics" data-term="standard deviation"><a href="{{ '/math/statistics/glossary/' | relative_url }}#term-standard-deviation">Standard deviation</a></li>
    <li data-glo-term data-term-group="statistics" data-term="standard error"><a href="{{ '/math/statistics/glossary/' | relative_url }}#term-standard-error">Standard error</a></li>
    <li data-glo-term data-term-group="statistics" data-term="systematic resampling"><a href="{{ '/math/statistics/glossary/' | relative_url }}#term-systematic-resampling">Systematic resampling</a></li>
    <li data-glo-term data-term-group="statistics" data-term="t-test"><a href="{{ '/math/statistics/glossary/' | relative_url }}#term-t-test">t-test</a></li>
    <li data-glo-term data-term-group="statistics" data-term="test statistic"><a href="{{ '/math/statistics/glossary/' | relative_url }}#term-test-statistic">Test statistic</a></li>
    <li data-glo-term data-term-group="statistics" data-term="trace plot"><a href="{{ '/math/statistics/glossary/' | relative_url }}#term-trace-plot">Trace plot</a></li>
    <li data-glo-term data-term-group="statistics" data-term="type i / ii error"><a href="{{ '/math/statistics/glossary/' | relative_url }}#term-type-i-ii-error">Type I / II error</a></li>
    <li data-glo-term data-term-group="statistics" data-term="unbiased"><a href="{{ '/math/statistics/glossary/' | relative_url }}#term-unbiased">Unbiased</a></li>
    <li data-glo-term data-term-group="statistics" data-term="uncertainty"><a href="{{ '/math/statistics/glossary/' | relative_url }}#term-uncertainty">Uncertainty</a></li>
    <li data-glo-term data-term-group="statistics" data-term="variance"><a href="{{ '/math/statistics/glossary/' | relative_url }}#term-variance">Variance</a></li>
    <li data-glo-term data-term-group="statistics" data-term="variational inference"><a href="{{ '/math/statistics/glossary/' | relative_url }}#term-variational-inference">Variational inference</a></li>
    <li data-glo-term data-term-group="statistics" data-term="weight"><a href="{{ '/math/statistics/glossary/' | relative_url }}#term-weight">Weight</a></li>
    <li data-glo-term data-term-group="statistics" data-term="welch's t"><a href="{{ '/math/statistics/glossary/' | relative_url }}#term-welch-s-t">Welch's t</a></li>
    <li data-glo-term data-term-group="statistics" data-term="z-score"><a href="{{ '/math/statistics/glossary/' | relative_url }}#term-z-score">z-score</a></li>
  </ul>
</div>
<script src="{{ '/assets/js/glossary-filter.js' | relative_url }}" defer></script>
