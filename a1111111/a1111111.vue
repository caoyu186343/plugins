<template>
  <div class="cc-container">
    <div>{{ CloudCC }}</div>
  </div>
</template>

<script>
export default {
  data() {
    return {
      CloudCC: "Hello CloudCC",
    };
  },
};
</script>
<style lang="scss" scoped>
.cc-container {
  text-align: center;
  padding: 8px;
  background: goldenrod;
}
</style>