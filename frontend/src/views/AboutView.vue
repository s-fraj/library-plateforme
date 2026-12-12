<script setup>
import Panel from '../components/Panel.vue'
</script>

<template>
  <div class="container" style="padding-top:30px; max-width:860px">
    <!-- TP4 : slot nommé #titre + slot par défaut -->
    <Panel>
      <template #titre>About Us</template>
      <p>Mini Library is a student project built with <strong>Vue.js 3</strong> (Composition API, script setup) and an <strong>Express</strong> backend with JWT authentication.</p>
      <p>Search books by title or author, hover a cover to read a quick summary, open a book page and add it to your personal library: <em>To Read</em>, <em>Reading Now</em> or <em>Finished</em>.</p>
    </Panel>
    <Panel>
      <template #titre>About this project</template>
      <p>Université de Gabès — ISI Medenine · LSI3. This project applies the three practical sessions: directives &amp; data binding (TP2), component communication (TP3) and advanced concepts — computed, watch, lifecycle, custom directive and slots (TP4).</p>
    </Panel>
  </div>
</template>