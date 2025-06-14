<template>
  <div class="cc-container">
     <table >
            <tr>
                <td class="ztlabel">项目启动<span class="req">*</span></td>
                <td class="ztdata">
                    <el-date-picker
                            v-model="xmqd"
                            type="date"
                            size="small"
                            value-format="yyyy-MM-dd"
                            placeholder="选择计划结束日期">
                    </el-date-picker>
                </td>
            </tr>
            <tr>
                <td class="ztlabel">项目出厂<span class="req">*</span></td>
                <td class="ztdata">
                    <el-date-picker
                            v-model="xmcc"
                            type="date"
                            size="small"
                            value-format="yyyy-MM-dd"
                            placeholder="选择计划结束日期">
                    </el-date-picker>
                </td>
            </tr>
            <tr>
                <td colspan="2">
                    <el-button type="primary"
                               size="small"
                               @click="doSave"
                    >保存</el-button>
                    <el-button type="info"
                               size="small"
                               @click="doCancel"
                    >取消</el-button>
                </td>
            </tr>
        </table>
  </div>
  
</template>

<script>
export default {
components: {
  HelloWorld,
},
data() {
  return {
    isMobile:false,
                inputSize: 'medium',  // medium、small 和 mini
				        showLog: false,
                xmid:"",
                xmqd:"",
                xmcc:"",
                msg:"",
                loading:false,
    componentInfo: {
      
      component: "component-ztjhtz1111",
      
      compName: "compName-ztjhtz1111",
      
      compDesc: "Component description information",
    },
    isLock: false,
  };
},
created() {
            if (this.$Components.get('editMode') == "edit") { // 编辑模式不触发
                return
            }
            let myCreated = eval(
                "(false || " + this.eleEventObj.myCreated + ")"
            );
            myCreated(this);
            this.createdInit();
            this.checkXmxx();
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