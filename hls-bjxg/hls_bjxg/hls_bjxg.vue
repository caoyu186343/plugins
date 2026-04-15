<template>
  <div class="opportunity-form">
    <!-- 简化表单 -->
    <el-form
      label-position="right"
      label-width="120px"
      :model="form"
      :rules="rules"
      ref="formRef"
      class="simple-form"
    >
      <div class="form-section">
        <h3>报价信息修改</h3>
        
        <el-row :gutter="20">
          <!-- 业务线 -->
          <el-col :span="8">
            <el-form-item label="业务线" prop="ywx">
              <el-select
                v-model="form.ywx"
                placeholder="请选择业务线"
                clearable
                style="width: 100%"
              >
                <el-option
                  v-for="item in ywxOptions"
                  :key="item.value"
                  :label="item.label"
                  :value="item.value"
                />
              </el-select>
            </el-form-item>
          </el-col>

          <!-- 甲方 -->
          <el-col :span="8">
            <el-form-item label="甲方" prop="khmc">
              <el-select
                v-model="form.khmc"
                filterable
                remote
                reserve-keyword
                :remote-method="loadKh"
                :loading="khLoading"
                placeholder="请输入甲方名称搜索"
                style="width: 100%"
              >
                <el-option
                  v-for="item in khOptions"
                  :key="item.value"
                  :label="item.label"
                  :value="item.value"
                />
              </el-select>
            </el-form-item>
          </el-col>

          <!-- 最终用户 -->
          <el-col :span="8">
            <el-form-item label="最终用户" prop="EndUser">
              <el-select
                v-model="form.EndUser"
                filterable
                remote
                reserve-keyword
                :remote-method="loadEndUser"
                :loading="endUserLoading"
                placeholder="请输入最终用户名称搜索"
                style="width: 100%"
              >
                <el-option
                  v-for="item in endUserOptions"
                  :key="item.value"
                  :label="item.label"
                  :value="item.value"
                />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="20">
          <!-- 装置行业 -->
          <el-col :span="8">
            <el-form-item label="装置行业" prop="zzhy">
              <el-select
                v-model="form.zzhy"
                placeholder="请选择装置行业"
                clearable
                style="width: 100%"
              >
                <el-option
                  v-for="item in zzhyOptions"
                  :key="item.value"
                  :label="item.label"
                  :value="item.value"
                />
              </el-select>
            </el-form-item>
          </el-col>

          <!-- 合同类型 新增 -->
          <el-col :span="8">
            <el-form-item label="合同类型" prop="htlx">
              <el-select
                v-model="form.htlx"
                placeholder="请选择合同类型"
                clearable
                style="width: 100%"
              >
                <el-option
                  v-for="item in htlxOptions"
                  :key="item.value"
                  :label="item.label"
                  :value="item.value"
                />
              </el-select>
            </el-form-item>
          </el-col>

          <!-- 质保期 新增 -->
          <el-col :span="8">
            <el-form-item label="质保期(月)" prop="zbq">
              <el-input-number
                v-model="form.zbq"
                :min="0"
                :max="360"
                placeholder="请输入质保期"
                style="width: 100%"
              />
            </el-form-item>
          </el-col>
        </el-row>
      </div>

      <!-- 按钮 -->
      <div class="form-actions">
        <el-button
          type="primary"
          @click="submitForm"
          :loading="loading"
          :disabled="loading"
        >
          {{ loading ? "提交中..." : "确认" }}
        </el-button>
        <el-button @click="resetForm">重置</el-button>
      </div>
    </el-form>
  </div>
</template>

<script>
import { fengerUtils as fus } from "../../utils/fengerUtils";
import { fccopen as fco } from "../../utils/fccopen";

export default {
  data() {
    return {
      componentInfo: {
        component: "hls-bjxg",
        compName: "hls-bjxg",
        compDesc: "Component bjxg information",
      },
      // 表单数据
      form: {
        ywx: "",        // 业务线
        khmc: "",       // 甲方
        EndUser: "",    // 最终用户
        zzhy: "",       // 装置行业
        htlx: "",       // 合同类型 新增
        zbq: "",        // 质保期 新增
      },
      // 加载状态
      loading: false,
      khLoading: false,
      endUserLoading: false,
      // 下拉选项
      ywxOptions: [
        { label: "系统服务业务", value: "系统服务业务" },
        { label: "系统销售业务", value: "系统销售业务" },
        { label: "海外工业自动化（国内EPC）", value: "海外工业自动化（国内EPC）" },
        { label: "海外工业自动化（海外直销）", value: "海外工业自动化（海外直销）" },
        { label: "核能", value: "核能" },
        { label: "重大客户", value: "重大客户" },
        { label: "装备自动化业务", value: "装备自动化业务" },
        { label: "自动化产品", value: "自动化产品" }
      ],
      zzhyOptions: [
        { label: "火电装置（300MW及以上）(PA)", value: "火电装置（300MW及以上）(PA)" },
        { label: "热电装置(PA)", value: "热电装置(PA)" },
        { label: "新能源装置(PA)", value: "新能源装置(PA)" },
        { label: "石化装置(PA)", value: "石化装置(PA)" },
        { label: "大化工装置(PA)", value: "大化工装置(PA)" },
        { label: "油气装置(PA)", value: "油气装置(PA)" },
        { label: "冶金装置(PA)", value: "冶金装置(PA)" },
        { label: "建材装置(PA)", value: "建材装置(PA)" },
        { label: "食品装置(PA)", value: "食品装置(PA)" },
        { label: "制药装置(PA)", value: "制药装置(PA)" },
        { label: "造纸装置(PA)", value: "造纸装置(PA)" },
        { label: "其它装置(PA)", value: "其它装置(PA)" },
        { label: "绿氢装置(PA)", value: "绿氢装置(PA)" },
        { label: "船舶装置(PA)", value: "船舶装置(PA)" },
        { label: "智慧园区装置(PA)", value: "智慧园区装置(PA)" },
        { label: "精细化工装置(PA)", value: "精细化工装置(PA)" }
      ],
      // 合同类型（你提供的完整枚举值）
      htlxOptions: [
        { label: "工程项目合同", value: "工程项目合同" },
        { label: "备件产品销售合同", value: "备件产品销售合同" },
        { label: "仪表产品销售合同", value: "仪表产品销售合同" },
        { label: "系统扩容服务合同", value: "系统扩容服务合同" },
        { label: "系统扩容项目合同", value: "系统扩容项目合同" },
        { label: "现场服务合同", value: "现场服务合同" },
        { label: "软件升级服务合同", value: "软件升级服务合同" },
        { label: "退役系统升级项目合同", value: "退役系统升级项目合同" },
        { label: "点检服务合同", value: "点检服务合同" },
        { label: "年保/维保服务合同", value: "年保/维保服务合同" },
        { label: "产品维修服务合同", value: "产品维修服务合同" },
        { label: "培训服务合同", value: "培训服务合同" },
        { label: "装备产品销售合同", value: "装备产品销售合同" },
        { label: "成套项目合同", value: "成套项目合同" },
        { label: "一般产品销售合同", value: "一般产品销售合同" },
        { label: "咨询服务合同", value: "咨询服务合同" },
        { label: "框架协议", value: "框架协议" },
        { label: "开口合同", value: "开口合同" },
        { label: "增值项目合同", value: "增值项目合同" },
        { label: "增值服务合同", value: "增值服务合同" }
      ],
      khOptions: [],         // 甲方选项
      endUserOptions: [],    // 最终用户选项
      // 校验规则
      //rules: {
      //  ywx: [{ required: true, message: "请选择业务线", trigger: "change" }],
      //  khmc: [{ required: true, message: "请选择甲方", trigger: "change" }],
      //  EndUser: [{ required: true, message: "请选择最终用户", trigger: "change" }],
      //  zzhy: [{ required: true, message: "请选择装置行业", trigger: "change" }],
      //  htlx: [{ required: true, message: "请选择合同类型", trigger: "change" }],
      //  zbq: [
      //    { required: true, message: "请输入质保期", trigger: "blur" },
      //    { type: "number", message: "质保期必须为数字", trigger: "blur" }
      //  ],
      //}
    };
  },
  mounted() {
    // 页面加载时获取当前数据ID
    this.loadDetailData();
  },
  methods: {
    // 加载详情数据（回显）
    loadDetailData() {
      const detailId = fus.getDetailId();
      if (!detailId) return;
      
      // 这里可以根据ID查询原数据回显，和你原有代码逻辑一致
      console.log("当前数据ID：", detailId);
    },

    // 搜索甲方（和你原有业主单位搜索逻辑完全一致）
    loadKh(query) {
      fco
        .init()
        .username(this.elePropObj?.username || "lijun1@cloudcc.com")
        .password(this.elePropObj?.password || "cloudcc2022")
        .init();
      
      const fcs = this.changeFcs();
      this.khLoading = true;

      let sql = "select id as value, name as label from Account where is_deleted = 0 and recordtype = '2023E465B90CD0EsVM4N'";
      sql += " and id not in ('0012018DCDFCAC74wd6v', '001202307312DF6RbniB', '0012023090D07B4JtAaH')";
      sql += " and ownerid !='0052023A0629C26G0oM2'";

      if (query) sql += ` and name like '%${query}%'`;
      sql += " limit 20";

      this.khOptions = fcs.cqlQuery("Account", sql);
      this.khLoading = false;
    },

    // 搜索最终用户（复用甲方搜索逻辑）
    loadEndUser(query) {
      const fcs = this.changeFcs();
      this.endUserLoading = true;

      let sql = "select id as value, name as label from Account where is_deleted = 0 and recordtype = '2023E465B90CD0EsVM4N'";
      sql += " and id not in ('0012018DCDFCAC74wd6v', '001202307312DF6RbniB', '0012023090D07B4JtAaH')";
      sql += " and ownerid !='0052023A0629C26G0oM2'";

      if (query) sql += ` and name like '%${query}%'`;
      sql += " limit 20";

      this.endUserOptions = fcs.cqlQuery("Account", sql);
      this.endUserLoading = false;
    },

    // 提交表单
    submitForm() {
      let _this = this;
      this.loading = true;
      
      this.$refs.formRef.validate((valid) => {
        if (valid) {
          console.log("表单数据:", this.form);
          
          let className = "Modify";
          let methodName = "BjXg";
          let detilid = window.$CCDK.CCDetail.getDetailId();
          
          let params = [
            {
              argType: "java.lang.String",
              argValue: detilid,
            },
            {
              argType: "java.lang.String",
              argValue: JSON.stringify(this.form),
            }
          ];

          window.$CCDK.CCCommon.post(className, methodName, params).then((res) => {
            console.log("SjXg 接口返回:", res);
            
            // 后端 result 为 true 表示接口调用成功
            if (res.result) {
              const { messageType, msg } = res.data;
              if (messageType === "success") {
                _this.$message.success(msg);
              } else {
                _this.$message.error(msg);
              }
            } else {
              _this.$message.error("接口调用异常，请联系管理员！");
            }
            _this.loading = false;
          }).catch(() => {
            _this.$message.error("网络请求失败，请稍后重试！");
            _this.loading = false;
          });
        } else {
          this.loading = false;
          this.$message.error("请检查必填项是否填写完整！");
        }
      });
    },

    // 重置表单
    resetForm() {
      this.$refs.formRef.resetFields();
    },

    // 数据库查询工具方法（和你原有代码完全一致）
    changeFcs() {
      return {
        cqlQuery(table, sql) {
          return fco.open().select().from(table).sql(sql);
        },
        update(table, list) {
          for (let item of list) item.CCObjectAPI = table;
          return fco.open().update(table).set().list(list).execute();
        }
      };
    }
  }
};
</script>

<style lang="scss" scoped>
// 完全沿用你原有页面的样式
.opportunity-form {
  padding: 8px;
  background: #fff;
}

.form-section {
  margin-bottom: 30px;
  padding: 5px 20px;
  border: 1px solid #e6e6e6;
  border-radius: 4px;
}

.form-section h3 {
  margin-bottom: 20px;
  padding-bottom: 10px;
  border-bottom: 1px solid #e6e6e6;
  color: #333;
}

.form-actions {
  text-align: center;
  margin-top: 30px;
}

.el-row {
  margin-bottom: 20px;
}

.simple-form {
  max-width: 1200px;
  margin: 0 auto;
}
</style>