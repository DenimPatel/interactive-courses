---
layout: page
title: "Search the guides"
permalink: /search/
section: ""
description: "Search every interactive guide part by title, term and topic — or browse the full listing grouped by series."
kicker: "Find a part"
subtitle: "Type a concept you remember — a part title, a term, a topic — and the matching parts appear. With JavaScript off, the full listing below is the page."
---

{%- comment -%}
Site search (#177). The fallback/full listing is rendered by Liquid from
_data (same loop shape as _layouts/section-hub.html) and IS the no-JS
page: every part and appendix entry grouped by series, each a real link.
assets/js/search.js (defer, this page only) enhances it: typed queries
filter against the build-generated index at /assets/data/search-index.json
and swap the listing for results; clearing the query restores the listing.
{%- endcomment -%}
<form id="site-search-form" role="search">
  <label for="site-search-input">Search the guides</label>
  <input id="site-search-input" class="hit-44" type="search" name="q" placeholder="eigen, RANSAC, beam search…" autocomplete="off" aria-describedby="site-search-status">
  <p id="site-search-status" class="site-search-status" role="status" aria-live="polite" aria-atomic="true">Type to search — the full listing below is always here.</p>
</form>
<ul id="site-search-results" class="site-search-results" hidden></ul>
<div id="site-search-fallback">
{%- for sec in site.data.sections %}
  {%- for sid in sec.series %}
    {%- assign s = site.data.series[sid] %}
  <h2 class="era-heading">{{ s.title }}</h2>
  <div class="card-grid card-grid--tight" style="margin-bottom:16px;">
    {%- for part in s.parts %}
    <a class="card reveal" href="{{ part.permalink | relative_url }}" style="text-decoration:none; color:inherit;">
      <div class="card-kicker">{{ part.short }}</div>
      <div class="card-title">{{ part.title }}</div>
      <p class="card-body">{{ part.blurb }}</p>
    </a>
    {%- endfor %}
    {%- for extra in s.appendix %}
    <a class="card reveal" href="{{ extra.permalink | relative_url }}" style="text-decoration:none; color:inherit;">
      <div class="card-kicker">{{ extra.short }}</div>
      <div class="card-title">{{ extra.title }}</div>
      <p class="card-body">{{ extra.blurb }}</p>
    </a>
    {%- endfor %}
  </div>
  {%- endfor %}
{%- endfor %}
</div>
<script>var SEARCH_INDEX_URL = "{{ '/assets/data/search-index.json' | relative_url }}";</script>
<script src="{{ '/assets/js/search.js' | relative_url }}" defer></script>
