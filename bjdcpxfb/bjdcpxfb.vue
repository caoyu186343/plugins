<template>
  <div class="cc-container">
    <el-form ref="formRef" :model="form" :rules="rules" label-width="120px" class="form">
      <el-form-item label="记录ID" prop="id">
        <el-input
          v-model.trim="form.id"
          clearable
          placeholder="请输入 bjdcpxhh.id（例如：b36202599CBC6ADfZvdU）"
          @keyup.enter.native="handleSubmit"
        />
      </el-form-item>

      <el-form-item label="快速模板">
        <el-select v-model="selectedPreset" filterable clearable placeholder="可选：一键填充" @change="applyPreset">
          <el-option v-for="p in presets" :key="p.key" :label="p.label" :value="p.key" />
        </el-select>
      </el-form-item>

      <el-form-item>
        <div class="hint">
          下拉可筛选、可手动输入；勾选“更新”才会写入数据库。
        </div>
      </el-form-item>

      <el-form-item label="gljygs">
        <div class="row">
          <el-checkbox v-model="updateFlags.gljygs">更新</el-checkbox>
          <el-select
            v-model="form.gljygs"
            filterable
            allow-create
            default-first-option
            clearable
            placeholder="例如：北京华康达计算机应用技术有限公司"
          >
            <el-option v-for="x in options.gljygs" :key="x" :label="x" :value="x" />
          </el-select>
        </div>
      </el-form-item>

      <el-form-item label="gljygsdm">
        <div class="row">
          <el-checkbox v-model="updateFlags.gljygsdm">更新</el-checkbox>
          <el-select
            v-model="form.gljygsdm"
            filterable
            allow-create
            default-first-option
            clearable
            placeholder="例如：1150"
          >
            <el-option v-for="x in options.gljygsdm" :key="x" :label="x" :value="x" />
          </el-select>
        </div>
      </el-form-item>

      <el-form-item label="gljygsbm">
        <div class="row">
          <el-checkbox v-model="updateFlags.gljygsbm">更新</el-checkbox>
          <el-select
            v-model="form.gljygsbm"
            filterable
            allow-create
            default-first-option
            clearable
            placeholder="例如：华康达工程 / 区域工程部 / 分包工软2026BG"
          >
            <el-option v-for="x in options.gljygsbm" :key="x" :label="x" :value="x" />
          </el-select>
        </div>
      </el-form-item>

      <el-form-item label="xmssdbm">
        <div class="row">
          <el-checkbox v-model="updateFlags.xmssdbm">更新</el-checkbox>
          <el-select
            v-model="form.xmssdbm"
            filterable
            allow-create
            default-first-option
            clearable
            placeholder="例如：华康达工程二部 / 分包工软2026BG"
          >
            <el-option v-for="x in options.xmssdbm" :key="x" :label="x" :value="x" />
          </el-select>
        </div>
      </el-form-item>

      <el-form-item label="sfjsfb">
        <div class="row">
          <el-checkbox v-model="updateFlags.sfjsfb">更新</el-checkbox>
          <el-select v-model="form.sfjsfb" clearable placeholder="例如：2">
            <el-option label="1" value="1" />
            <el-option label="2" value="2" />
          </el-select>
        </div>
      </el-form-item>

      <el-form-item label="fbcpxhte">
        <div class="row">
          <el-checkbox v-model="updateFlags.fbcpxhte">更新</el-checkbox>
          <el-input
            v-model.trim="form.fbcpxhte"
            clearable
            placeholder="例如：11316258.60（为空则写null）"
          />
        </div>
      </el-form-item>

      <el-form-item>
        <el-button type="primary" :loading="loading" @click="handleSubmit">提交更新</el-button>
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
      
      component: "component-bjdcpxfb",
      
      compName: "compName-bjdcpxfb",
      
      compDesc: "Component description information",
    }
    ,
    loading: false,
    selectedPreset: "",
    form: {
      id: "",
      gljygs: "",
      gljygsdm: "",
      gljygsbm: "",
      xmssdbm: "",
      sfjsfb: "",
      fbcpxhte: "",
    },
    updateFlags: {
      gljygs: true,
      gljygsdm: true,
      gljygsbm: true,
      xmssdbm: true,
      sfjsfb: true,
      fbcpxhte: false,
    },
    options: {
      gljygs: ["北京华康达计算机应用技术有限公司", "杭和", "北京和利时工业软件有限公司"],
      gljygsdm: ["1150", "1100", "1120"],
      gljygsbm: ["华康达工程", "区域工程部", "分包工软2026BG"],
      xmssdbm: ["华康达工程二部", "分包工软2026BG"],
    },
    presets: [
      {
        key: "huakd",
        label: "华康达工程（1150/华康达工程/华康达工程二部/sfjsfb=2）",
        fields: {
          gljygs: "北京华康达计算机应用技术有限公司",
          gljygsdm: "1150",
          gljygsbm: "华康达工程",
          xmssdbm: "华康达工程二部",
          sfjsfb: "2",
        },
      },
      {
        key: "hanghe",
        label: "杭和（1100/区域工程部/sfjsfb=2）",
        fields: {
          gljygs: "杭和",
          gljygsdm: "1100",
          gljygsbm: "区域工程部",
          xmssdbm: "",
          sfjsfb: "2",
        },
      },
      {
        key: "gongruan",
        label: "分包工软2026BG（1120/分包工软2026BG/sfjsfb=2）",
        fields: {
          gljygs: "北京和利时工业软件有限公司",
          gljygsdm: "1120",
          gljygsbm: "分包工软2026BG",
          xmssdbm: "分包工软2026BG",
          sfjsfb: "2",
        },
      },
      {
        key: "clear",
        label: "清空关联交易（gljygs/dm/bm空，sfjsfb=1）",
        fields: {
          gljygs: "",
          gljygsdm: "",
          gljygsbm: "",
          xmssdbm: "",
          sfjsfb: "1",
        },
      },
    ],
    rules: {
      id: [{ required: true, message: "id不能为空", trigger: "blur" }],
    },
    resultText: "",
  };
},
methods: {
  applyPreset() {
    const p = this.presets.find((x) => x.key === this.selectedPreset);
    if (!p) {
      return;
    }
    Object.assign(this.form, p.fields);
    // 选择模板时，默认勾选模板相关字段更新
    this.updateFlags.gljygs = true;
    this.updateFlags.gljygsdm = true;
    this.updateFlags.gljygsbm = true;
    this.updateFlags.xmssdbm = true;
    this.updateFlags.sfjsfb = true;
  },
  handleReset() {
    this.selectedPreset = "";
    this.resultText = "";
    this.form = {
      id: "",
      gljygs: "",
      gljygsdm: "",
      gljygsbm: "",
      xmssdbm: "",
      sfjsfb: "",
      fbcpxhte: "",
    };
    this.updateFlags = {
      gljygs: true,
      gljygsdm: true,
      gljygsbm: true,
      xmssdbm: true,
      sfjsfb: true,
      fbcpxhte: false,
    };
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
      const payload = {
        fields: {
          gljygs: this.form.gljygs,
          gljygsdm: this.form.gljygsdm,
          gljygsbm: this.form.gljygsbm,
          xmssdbm: this.form.xmssdbm,
          sfjsfb: this.form.sfjsfb,
          fbcpxhte: this.form.fbcpxhte,
        },
        updateFlags: { ...this.updateFlags },
      };

      const res = fcs
        .callJava()
        .class("bjdcpxfb")
        .method("updateBjdcpxhhById")
        .params()
        .string(this.form.id)
        .string(JSON.stringify(payload))
        .send();

      this.resultText = JSON.stringify(res, null, 2);
      if (res && res.success) {
        this.$message({ message: "更新成功", type: "success" });
      } else {
        this.$message({ message: (res && res.message) || "更新失败", type: "error" });
      }
    } catch (e) {
      this.resultText = JSON.stringify({ error: e + "" }, null, 2);
      this.$message({ message: e + "", type: "error" });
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
  max-width: 860px;
}

.row {
  display: grid;
  grid-template-columns: 64px 1fr;
  align-items: center;
  column-gap: 10px;
  width: 100%;
}

.hint {
  color: #666;
  font-size: 12px;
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