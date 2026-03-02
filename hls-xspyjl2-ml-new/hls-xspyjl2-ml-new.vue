<template>
  <div class="cc-container">
    <el-form label-position="right" label-width="200px" :model="formData" :rules="rules">
      <el-form-item label="阶段状态">
        <el-select v-model="formData.stage" filterable placeholder="请选择阶段" style="width:350px">
          <el-option 
            v-for="item in stageOptions" 
            :key="item.value" 
            :label="item.label" 
            :value="item.value"
          ></el-option>
        </el-select>
      </el-form-item>
      
      <el-form-item label="阶段附件" v-if="formData.stage !== '引导预算' && currentDbStage !== '引导预算'">
        <el-upload
          ref="fileUpload"
          :auto-upload="true"
          :show-file-list="false"
          :data="fileConfig.params"
          :headers="fileConfig.headers"
          :before-upload="setFileInfo"
          :on-success="uploadSuccess"
          :on-remove="removeFile"
          :action="fileConfig.action"
          :limit="10"
          multiple>
          <el-button slot="trigger" size="small" type="primary">选择文件</el-button>
          <div slot="tip" class="upload-tip">
            支持多选文件上传，最多10个文件，单个文件不超过10MB
          </div>
        </el-upload>
        
        <!-- 自定义文件列表显示 -->
        <div v-if="formData.fileList && formData.fileList.length > 0"  >
          <div style="margin-bottom: 10px;">
            <el-button 
              size="mini" 
              type="warning" 
              @click="clearAllFiles">
              清空所有文件
            </el-button>
          </div>
          <div v-for="(file, index) in formData.fileList" :key="index" class="file-item">
            <el-link 
              :underline="false" 
              type="primary" 
              class="file-name">
              {{ file.filename }}
            </el-link>
            <el-button 
              size="mini" 
              type="danger" 
              icon="el-icon-delete" 
              class="delete-btn"
              @click="removeFileByIndex(index)">
            </el-button>
          </div>
        </div>
      </el-form-item>
      
      <el-form-item label="预算情况" :required="formData.stage === '引导预算' || currentDbStage === '引导预算'" v-if="formData.stage === '引导预算' || currentDbStage === '引导预算'">
        <el-select v-model="formData.budgetSituation" filterable placeholder="请选择预算情况" style="width:350px">
          <el-option 
            v-for="item in budgetOptions" 
            :key="item.value" 
            :label="item.label" 
            :value="item.value"
          ></el-option>
        </el-select>
      </el-form-item>
      
      <el-form-item>
        <el-button type="primary" @click="onSubmit" size="small">提交</el-button>
      </el-form-item>
    </el-form>
  </div>
</template>

<script>
import { fccopen as fco } from "../../utils/fccopen";
import { fengerUtils as fus } from "../../utils/fengerUtils";
export default {
  name: "hls-xspyjl2-ml-new",
  props: {
        elePropObj: {
          type: Object,
          // default: () => ({
          //   username: "lijun1@cloudcc.com",
          //   password: "cloudcc2022"
          // }),
          //sandbox.dev@hollysys.com/Admin2023!
          default: () => ({ username: "sandbox.dev@hollysys.com", password: "Admin2023!" }),
        },
        eleEventObj: {
          type: Object,
          default: () => ({
            myCreated: `function created(self) {
           // self即this,本组件的vue实例
          }`,
            myMounted: `function mounted(self) {
           // self即this,本组件的vue实例
          }`,
            myDestroyed: `function destroyed(self) {
           // self即this,本组件的vue实例
          }`,
            myMouseover: `function myMouseover(self) {
           // self即this,本组件的vue实例
          }`,
          }),
        },
},
data() {
  return {

      
      componentInfo: {
        component: "hls-xspyjl2-ml-new",
        compName: "线索培育按钮",
        compDesc: "线索培育记录管理",
      },
      isLock: false,
      formData: {
        stage: "",
        budgetSituation: "",
        fileIds: "",
        fileList: []
      },
      currentDbStage: "", // 数据库中的当前阶段（用于判断预算情况字段是否显示）
      isLastStage: false, // 标记是否为最后一个阶段
      stageOptions: [
        { value: "识别客户痛点", label: "识别客户痛点" },
        { value: "识别痛苦链及关联分析", label: "识别痛苦链及关联分析" },
        { value: "识别关键决策者并激发兴趣", label: "识别关键决策者并激发兴趣" },
        { value: "引导客户关键决策者认可痛点", label: "引导客户关键决策者认可痛点" },
        { value: "竞争分析及我方差异化优势分析", label: "竞争分析及我方差异化优势分析" },
        { value: "客户需求与产品相匹配并提出解决方案", label: "客户需求与产品相匹配并提出解决方案" },
        { value: "引导客户关键决策者认可方案", label: "引导客户关键决策者认可方案" },
        { value: "引导关键决策者确认痛点及确认方案", label: "引导关键决策者确认痛点及确认方案" },
        { value: "引导预算", label: "引导预算" }
      ],
      budgetOptions: [
        { value: "有需求有预算", label: "有需求有预算" },
        { value: "有需求无预算", label: "有需求无预算" },
        { value: "无预算无需求", label: "无预算无需求" }
      ],
      fileConfig: {
        action: "",
        params: {
          fileName: "",
          groupid: "",
          libid: "",
          parentid: "",
          isFromEmail: ""
        },
        headers: {
          Accesstoken: ""
        }
      },
      rules: {}
    };
  },
  mounted() {
    this.getUploadAction();
    //this.loadxspyjl2Data();
  },
  methods: {
    // 获取线索培育记录数据
    loadxspyjl2Data() {
      let oppId = fus.getDetailId();
      console.log("获取对象ID:", oppId);
      
      // 调试props信息
      console.log("this.elePropObj:", this.elePropObj);
      console.log("this.elePropObj类型:", typeof this.elePropObj);
      console.log("this.elePropObj.username:", this.elePropObj.username);
      console.log("this.elePropObj.password:", this.elePropObj.password);
      
      if (!this.isEmpty(oppId)) {
        // 初始化fco连接
        if (this.elePropObj && this.elePropObj.username && this.elePropObj.password) {
          console.log("使用props中的用户名密码初始化fco");
          fco.init().username(this.elePropObj.username).password(this.elePropObj.password).init();
        } else {
          console.log("props中没有用户名密码，使用默认值");
          // 使用默认的用户名密码
          fco.init().username("sandbox.dev@hollysys.com").password("Admin2023!").init();
        }
        let fcs = this.changeFcs();
        let xspyjl2Data = fcs.cqlQuery("xspyjl2", `select * from xspyjl2 where is_deleted =0 and  xsxx = '${oppId}'`);
        console.log(`select * from xspyjl2 where id = '${oppId}'`)
        
        if (xspyjl2Data && xspyjl2Data.length > 0) {
          console.log("xspyjl2数据:", xspyjl2Data[0]);
          let data = xspyjl2Data[0];
          
          // 初始化阶段字段
          if (data.zt && !this.isEmpty(data.zt)) {
            // 保存数据库中的当前阶段（用于判断预算情况字段是否显示）
            this.currentDbStage = data.zt;
            
            // 找到当前状态在数组中的索引
            let currentIndex = this.stageOptions.findIndex(item => item.value === data.zt);
            if (currentIndex !== -1 && currentIndex < this.stageOptions.length - 1) {
              // 显示下一个状态
              this.formData.stage = this.stageOptions[currentIndex + 1].value;
              this.isLastStage = false;
              console.log("数据库当前阶段:", data.zt, "页面显示下一阶段:", this.formData.stage);
            } else {
              // 如果已经是最后一个状态，保持当前状态
              this.formData.stage = data.zt;
              this.isLastStage = true;
              console.log("已是最后阶段，保持当前状态:", data.zt);
              
              // 初始化当前阶段的附件
              let lastStageIndex = this.stageOptions.length - 1;
              if (lastStageIndex >= 0) {
                let fileFieldName = "files" + lastStageIndex;
                if (data[fileFieldName] && !this.isEmpty(data[fileFieldName])) {
                  this.formData.fileIds = data[fileFieldName];
                  console.log("初始化最后阶段的文件ID:", data[fileFieldName]);
                }
              }
            }
          }
          
          // 初始化其他字段（如果需要）
          if (data.ysqk && !this.isEmpty(data.ysqk)) {
            this.formData.budgetSituation = data.ysqk;
            console.log("初始化预算情况:", data.ysqk);
          }
        } else {
          console.log("未找到xspyjl2数据");
        }
      } else {
        console.log("未获取到对象ID");
      }
    },
    
    // 数据库操作封装
    changeFcs() {
      return {
        cqlQuery(table, sql) {
          return fco.open().select().from(table).sql(sql);
        },
        update(table, list) {
          for (let item of list) {
            item.CCObjectAPI = table;
          }
          let result = fco.open().update(table).set().list(list).execute();
          return { result, returnInfo: fco.message };
        }
      };
    },
    
    // 提交保存方法
    onSubmit() {
      // 验证预算情况（当页面所选或数据库阶段为"引导预算"时）
      if ((this.formData.stage === '引导预算' || this.currentDbStage === '引导预算') && this.isEmpty(this.formData.budgetSituation)) {
        this.$alert('预算情况不能为空，请选择预算情况', '提示', {
          confirmButtonText: '确定',
          type: 'warning'
        });
        return;
      }
      
      this.submitForm();
    },
    
    // 提交表单数据
    submitForm() {
      
      let xsxxids = localStorage.getItem('xsxxids');
      console.log("提交保存，对象ID:", xsxxids);
      
      if (!this.isEmpty(xsxxids)) {
        // 初始化fco连接
        if (this.elePropObj && this.elePropObj.username && this.elePropObj.password) {
          fco.init().username(this.elePropObj.username).password(this.elePropObj.password).init();
        } else {
          fco.init().username("sandbox.dev@hollysys.com").password("Admin2023!").init();
        }
        
        // 准备保存数据
        console.log("=== 开始准备保存数据 ===");
        console.log("数据库当前阶段 (currentDbStage):", this.currentDbStage);
        console.log("页面显示阶段 (formData.stage):", this.formData.stage);

        // 按页面显示值直接提交：仅提交 zt、fj、ysqk（三项 + id），不做任何阶段判断/映射
        // 如果是"引导预算"阶段，附件字段设置为空字符串
        let fileIds = this.formData.fileIds;
        if (this.formData.stage === '引导预算' || this.currentDbStage === '引导预算') {
          fileIds = "";
        }
        
        let saveData = {
          id: JSON.stringify(xsxxids.split(",")),
          zt: this.formData.stage,
          ysqk: this.formData.budgetSituation,
          fj: fileIds
        };
        console.log("按页面值提交:", JSON.stringify(saveData));
        
        console.log("=== 最终保存数据 ===");
        console.log("完整保存数据对象:", JSON.stringify(saveData, null, 2));
        console.log("保存的阶段值 (saveData.zt):", saveData.zt);
        
        // 调用后台保存方法
        let result = fco.callJava().class("OpportunityUtils").method("savexspyjl2").params().map(saveData).send();
        console.log("=== 后台返回结果 ===");
        console.log("保存结果:", result);
        
        // 显示调试日志
        if (result && result.data && result.data.debugLog) {
          console.log("=== 后台调试日志 ===");
          console.log(result.data.debugLog);
          // 在页面上也显示调试日志（暂时隐藏）
          // this.$alert(result.data.debugLog, '后台调试日志', {
          //   confirmButtonText: '确定',
          //   type: 'info',
          //   dangerouslyUseHTMLString: false
          // });
        }
        
        if (result && result.data && result.data.code == 200) {
          this.successMsg("保存成功");
          // 延迟关闭弹窗并刷新，确保用户能看到成功提示
          setTimeout(() => {
            fus.closeDialog("线索培育记录");
            location.reload();
          }, 1500);
        } else {
          let errorMsg = result && result.data && result.data.errorMsg ? result.data.errorMsg : (result ? result.returnInfo : "保存失败");
          this.$message.error(errorMsg);
        }
      } else {
        this.errorMsg("未获取到对象ID");
      }
    },
    
    // 成功消息提示
    successMsg(msg) {
      this.$message({
        message: msg,
        type: 'success',
        duration: 3000, // 显示3秒
        offset: 50,
        showClose: true // 显示关闭按钮
      });
    },
    
    // 错误消息提示
    errorMsg(msg) {
      this.$message({
        message: msg,
        type: 'error',
        offset: 50
      });
    },
    
    // 判断字符串是否为空
    isEmpty(str) {
      return str === null || str === undefined || str === '';
    },
    
    // 获取上传接口地址
    getUploadAction() {
      let action = "https://ap1.apis.cloudcc.cn/api/file/upload";
      try {
        action = window.$CCDK.CCConfig.getSvc()['ccex-apitsf'] + "/api/file/upload";
      } catch (e) {
        console.log(e);
        let openParam = fco.getOpenParams();
        action = openParam.openurl + "/api/file/upload";
      }
      this.fileConfig.action = action;
      console.log("getUploadAction", action);
    },
    
    // 上传前处理
    setFileInfo(file) {
      this.fileConfig.params.fileName = file.name;
      try {
        let token = window.$CCDK.CCToken.getToken();
        this.fileConfig.headers.Accesstoken = token;
      } catch (e) {
        console.log(e);
        let openParam = fco.getOpenParams();
        this.fileConfig.headers.Accesstoken = openParam.token;
      }
    },
    
    // 上传成功处理
    uploadSuccess(response, file, fileList) {
      let oppId = fus.getDetailId();
      console.log("uploadSuccess",oppId);
      console.log("uploadSuccess", response, file, fileList);
      this.setFiles(fileList);
      this.$message.success(`文件 ${file.name} 上传成功`);
    },
    
    // 删除文件处理
    removeFile(file, fileList) {
      console.log("removeFile", file, fileList);
      this.setFiles(fileList);
      
      // 清空Element UI上传组件的文件列表
      if (this.$refs.fileUpload) {
        this.$refs.fileUpload.clearFiles();
      }
      
      this.$message.success(`文件 ${file.name} 已删除`);
    },
    
    // 设置文件列表
    setFiles(list) {
      let ids = [];
      let files = [];
      for (let item of list) {
        if (item.response && item.response.data) {
          let data = item.response.data;
          ids.push(data.fileid);
          files.push({
            filename: data.name + "." + data.type,
            fileid: data.fileid
          });
        }
      }
      this.formData.fileIds = ids.join(",");
      this.formData.fileList = files;
      console.log("setFiles", this.formData);
    },
    
    // 按索引删除文件
    removeFileByIndex(index) {
      // 从formData.fileList中删除
      this.formData.fileList.splice(index, 1);
      
      // 重新构建fileIds
      let ids = [];
      for (let file of this.formData.fileList) {
        if (file.fileid) {
          ids.push(file.fileid);
        }
      }
      this.formData.fileIds = ids.join(",");
      
      // 清空Element UI上传组件的文件列表
      if (this.$refs.fileUpload) {
        this.$refs.fileUpload.clearFiles();
      }
      
      console.log("removeFileByIndex", this.formData);
      this.$message.success('文件已删除');
    },
    
    // 清空所有文件
    clearAllFiles() {
      this.formData.fileList = [];
      this.formData.fileIds = "";
      
      // 清空Element UI上传组件的文件列表
      if (this.$refs.fileUpload) {
        this.$refs.fileUpload.clearFiles();
      }
      
      console.log("clearAllFiles", this.formData);
      this.$message.success('所有文件已清空');
    }
  }
};
</script>
<style lang="scss" scoped>
.cc-container {
  padding: 8px;
}

.el-form-item {
  margin-bottom: 20px;
}

/* 上传组件样式 */
.upload-tip {
  color: #606266;
  font-size: 12px;
  margin-top: 7px;
  white-space: nowrap;
  display: block;
  word-break: keep-all;
}

/* 文件列表容器样式 */
.file-list-container {
  margin-top: 10px;
  padding: 8px;
  background-color: #f8f9fa;
  border-radius: 4px;
  border: 1px solid #e9ecef;
}

/* 文件项样式 */
.file-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 8px;
  padding: 6px 8px;
  background-color: #ffffff;
  border-radius: 3px;
  border: 1px solid #e9ecef;
  transition: all 0.2s ease;
  width: 345px;
}

.file-item:hover {
  background-color: #f8f9fa;
  border-color: #007bff;
}

.file-item:last-child {
  margin-bottom: 0;
}

/* 文件名样式 */
.file-name {
  flex: 1;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  max-width: 250px;
  font-size: 13px;
  color: #007bff !important;
  margin-right: 10px;
}

.file-name:hover {
  color: #0056b3 !important;
}

/* 删除按钮样式 */
.delete-btn {
  flex-shrink: 0;
  padding: 4px 6px;
  min-width: 24px;
  height: 24px;
}

.delete-btn:hover {
  background-color: #dc3545;
  border-color: #dc3545;
}

/* 修复Element UI上传组件的样式问题 */
:deep(.el-upload__tip) {
  color: #606266;
  font-size: 12px;
  margin-top: 7px;
  white-space: nowrap !important;
  display: block !important;
  word-break: keep-all !important;
}

/* 必填字段样式 */
.el-form-item.is-required .el-form-item__label::before {
  content: '*';
  color: #f56c6c;
  margin-right: 4px;
}

/* 确保el-form-item有足够的宽度 */
:deep(.el-form-item) {
  margin-bottom: 20px;
}
</style>