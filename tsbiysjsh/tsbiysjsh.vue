<template>
  <div class="cc-container">
    <el-form
      ref="formRef"
      :model="form"
      :rules="rules"
      label-width="120px"
      class="form"
    >
      <el-form-item label="项目号" prop="queryXmh">
        <el-input
          v-model.trim="form.queryXmh"
          placeholder="请输入项目号（例如：-2506）"
          clearable
          @keyup.enter.native="handleSubmit"
        />
      </el-form-item>

      <el-form-item label="排除前缀" prop="queryNotString">
        <el-input
          v-model.trim="form.queryNotString"
          placeholder="可选：排除某个项目号前缀（例如：H 或 L250）"
          clearable
          @keyup.enter.native="handleSubmit"
        />
      </el-form-item>

      <el-form-item>
        <el-button type="primary" :loading="loading" @click="handleSubmit">推送到BI</el-button>
        <el-button :disabled="loading" @click="handleReset">重置</el-button>
      </el-form-item>
    </el-form>

    <div v-if="resultText" class="result">
      <div class="result-title">返回结果</div>
      <pre class="result-pre">{{ resultText }}</pre>
    </div>
  </div>
</template>

<script>

import { fccservice as fcs } from "../../utils/fccservice";

export default {
data() {
  return {
    componentInfo: {
      
      component: "component-tsbiysjsh",
      
      compName: "compName-tsbiysjsh",
      
      compDesc: "Component description information",
    }
    ,
    loading: false,
    form: {
      queryXmh: "",
      queryNotString: "",
    },
    rules: {
      queryXmh: [{ required: true, message: "项目号不能为空", trigger: "blur" }],
    },
    resultText: "",
  };
},
methods: {
  handleReset() {
    this.form.queryXmh = "";
    this.form.queryNotString = "";
    this.resultText = "";
    if (this.$refs.formRef) {
      this.$refs.formRef.clearValidate();
    }
  },
  handleSubmit() {
    if (!this.$refs.formRef) {
      return;
    }
    this.$refs.formRef.validate((valid) => {
      if (!valid) {
        return;
      }
      this.callBackend();
    });
  },
  callBackend() {
    this.loading = true;
    this.resultText = "";
    try {
      if (typeof fcs === "undefined" || !fcs.callJava) {
        throw new Error("未找到 fcs.callJava（请确认运行在CloudCC插件环境）");
      }
      const res = fcs
        .callJava()
        .class("UpdatePzglUtil")
        .method("sendXmysjsjToBi")
        .params()
        .string(this.form.queryXmh)
        .string(this.form.queryNotString || "")
        .send();

      if (res && res.result) {
        this.$message({ message: "推送成功", type: "success" });
      } else {
        this.$message({ message: (res && (res.message || res.msg)) || "推送失败", type: "error" });
      }
      this.resultText = JSON.stringify(res, null, 2);
    } catch (e) {
      this.$message({ message: e + "", type: "error" });
      this.resultText = JSON.stringify({ error: e + "" }, null, 2);
    } finally {
      this.loading = false;
    }
  },
},
};
</script>
<style lang="scss" scoped>
.cc-container {
  padding: 12px;
}

.form {
  max-width: 720px;
}

.result {
  margin-top: 12px;
  max-width: 960px;
}

.result-title {
  font-size: 14px;
  font-weight: 600;
  margin-bottom: 6px;
}

.result-pre {
  background: #0b1020;
  color: #d6e1ff;
  padding: 10px;
  border-radius: 6px;
  overflow: auto;
  font-size: 12px;
  line-height: 1.4;
}
</style>