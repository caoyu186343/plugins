<template>
  <div class="cc-container">
     <HelloWorld />
  </div>
</template>

<script>
import HelloWorld from "./components/HelloWorld.vue";
export default {
components: {
  HelloWorld,
},
data() {
  return {
    componentInfo: {
      
      component: "component-test",
      
      compName: "compName-test",
      
      compDesc: "Component description information",
    }
  };
},
};
</script>
<style lang="scss" scoped>
.cc-container {
  text-align: center;
  padding: 8px;
}
</style>