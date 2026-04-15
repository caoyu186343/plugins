<template>
  <div class="cc-container">
    <el-form label-position="right" label-width="100px" :model="formData" :rules="rules">
      
      <el-form-item label="上传附件" :prop="isBLevel ? '' : 'fileIds'">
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
            <span v-if="!isBLevel" style="color: #f56c6c; display: inline;">*</span><span style="display: inline;"> 支持多选文件上传，最多10个文件，单个文件不超过10MB</span><span v-if="!isBLevel" style="display: inline;">（必填）</span>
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
      
      <el-form-item>
        <div class="button-group">
          <el-button type="primary" @click="onCloseLeads" size="small">关闭线索</el-button>
          <el-button type="warning" @click="onRejectClose" size="small">驳回关闭申请</el-button>
        </div>
      </el-form-item>
    </el-form>
  </div>
</template>

<script>
import { fccopen as fco } from "../../utils/fccopen";
import { fengerUtils as fus } from "../../utils/fengerUtils";
export default {
  name: "hls-xsgb-ml",
  props: {
        elePropObj: {
          type: Object,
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
        component: "hls-xsgb-ml",
        compName: "线索关闭",
        compDesc: "线索关闭管理",
      },
      isLock: false,
      isBLevel: false, // 是否为B级线索
      formData: {
        fileIds: "",
        fileList: []
      },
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
      rules: {
        fileIds: [
          { required: true, message: ' ', trigger: 'change' }
        ]
      }
    };
  },
  mounted() {
    this.getUploadAction();
    this.checkLeadLevel();
  },
  methods: {
    
    // 检查线索分级
    checkLeadLevel() {
      try {
        const sel = window.$CCDK.CCList.getSelected() || {};
        let ids = sel.ids || [];
        const detailId = window.$CCDK.CCDetail.getDetailId();
        if (!ids.length && detailId) {
          ids = [detailId];
        }
        
        if (ids.length > 0) {
          // 初始化fco连接
          if (this.elePropObj && this.elePropObj.username && this.elePropObj.password) {
            fco.init().username(this.elePropObj.username).password(this.elePropObj.password).init();
          } else {
            fco.init().username("sandbox.dev@hollysys.com").password("Admin2023!").init();
          }
          
          const idsIn = "('" + ids.join("','") + "')";
          const sql = "select id,xsfj,zt,xsfzr,name from xsxx where is_deleted = 0 and id in " + idsIn;
          const rows = fco.open().select().from("xsxx").sql(sql);

          for(let row of rows){
            console.log("线索分级检查结果", row.id, row.xsfj, row.zt, row.xsfzr);
            if((row.zt || "").toLowerCase() !== "待决策".toLowerCase()){
              this.errorMsg("您选择的线索“" + row.name + "”非待决策状态，不允许关闭审核");
              // 关闭弹窗并刷新页面
              setTimeout(() => {
                if (typeof fus !== 'undefined' && fus.closeDialog) {
                  fus.closeDialog("线索关闭审核");
                }
                // location.reload();
              }, 500);
              return;
            }

          }

          if (Array.isArray(rows) && rows.length > 0) {
            // 如果全部为B级，则不显示必填标记
            this.isBLevel = rows.every(r => (r.xsfj || "") === "B级");
            
            // 动态设置验证规则
            if (this.isBLevel) {
              this.rules = {};
            } else {
              this.rules = {
                fileIds: [
                  { required: true, message: ' ', trigger: 'change' }
                ]
              };
            }
          }
        }
      } catch (e) {
        console.log("检查线索分级失败:", e);
        // 默认按必填处理
        this.isBLevel = false;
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
    
    // 关闭线索方法
    onCloseLeads() {
      // 获取选中的线索ID
      const sel = window.$CCDK.CCList.getSelected() || {};
      let ids = sel.ids || [];

      const detailId =  window.$CCDK.CCDetail.getDetailId();
      if(!ids.length){
        if(detailId){
          ids = [detailId];
        }
      }

      
      if(!ids.length){
        window.$CCDK.CCMessage.showMessage('请先勾选记录', 'warning');
        return;
      }
      
      // 初始化fco连接
      if (this.elePropObj && this.elePropObj.username && this.elePropObj.password) {
        fco.init().username(this.elePropObj.username).password(this.elePropObj.password).init();
      } else {
        fco.init().username("sandbox.dev@hollysys.com").password("Admin2023!").init();
      }

      // 根据所选线索分级判断附件是否必填：B级不必填，其它级别必填
      let requireFile = true;
      try {
        const idsIn = "('" + ids.join("','") + "')";
        const sql = "select id,xsfj from xsxx where is_deleted = 0 and id in " + idsIn;
        const rows = fco.open().select().from("xsxx").sql(sql);
        if (Array.isArray(rows) && rows.length > 0) {
          // 若全部为B级，则不要求附件
          requireFile = rows.some(r => (r.xsfj || "") !== "B级");
          console.log("requireFile", requireFile);
          console.log("rows", rows);
        }
      } catch(e) {
        // 查询异常则保持默认必填
        requireFile = true;
      }
      if (requireFile && this.isEmpty(this.formData.fileIds)) {
        this.errorMsg("附件不能为空，请上传相关文档");
        return;
      }
      
      // 准备关闭数据
      let closeData = {
        xsIds: ids.join(","),
        xsgbwd: this.formData.fileIds,
        targetStatus: "确认放弃", // 固定为线索关闭状态
        gbReason: "" // 不再使用
      };
      
      console.log("关闭线索数据:", closeData);
      
      // 调用后台关闭方法
      let result = fco.callJava().class("Xsxx").method("xsgb").params().map(closeData).send();
      console.log("关闭结果:", result);
      
      if (result && result.data && result.data.code == 200) {
        this.successMsg("线索关闭成功");
        // 延迟关闭弹窗并刷新，确保用户能看到成功提示
        setTimeout(() => {
          fus.closeDialog("线索关闭");
          location.reload();
        }, 1500);
      } else {
        this.$message.error(result && result.data ? result.data.errorMsg : "操作失败");
      }
    },
    
    // 驳回关闭申请方法
    onRejectClose() {
      // 获取选中的线索ID
      const sel = window.$CCDK.CCList.getSelected() || {};
      let ids = sel.ids || [];
      
      const detailId =  window.$CCDK.CCDetail.getDetailId();
      if(!ids.length){
        if(detailId){
          ids = [detailId];
        }
      }

      if(!ids.length){
        window.$CCDK.CCMessage.showMessage('请先勾选记录', 'warning');
        return;
      }

      // 根据所选线索分级判断附件是否必填：B级不必填，其它级别必填
      let requireFile = true;
      try {
        const idsIn = "('" + ids.join("','") + "')";
        const sql = "select id,xsfj from xsxx where is_deleted = 0 and id in " + idsIn;
        const rows = fco.open().select().from("xsxx").sql(sql);
        if (Array.isArray(rows) && rows.length > 0) {
          // 若全部为B级，则不要求附件
          requireFile = rows.some(r => (r.xsfj || "") !== "B级");
          console.log("requireFile", requireFile);
          console.log("rows", rows);
        }
      } catch(e) {
        // 查询异常则保持默认必填
        requireFile = true;
      }
      if (requireFile && this.isEmpty(this.formData.fileIds)) {
        this.errorMsg("附件不能为空，请上传相关文档");
        return;
      }

      
      // 验证附件必填
      // if (this.isEmpty(this.formData.fileIds)) {
      //   this.errorMsg("附件不能为空，请上传相关文档");
      //   return;
      // }
      
      // 初始化fco连接
      if (this.elePropObj && this.elePropObj.username && this.elePropObj.password) {
        fco.init().username(this.elePropObj.username).password(this.elePropObj.password).init();
      } else {
        fco.init().username("sandbox.dev@hollysys.com").password("Admin2023!").init();
      }
      
      // 准备驳回数据
      let rejectData = {
        xsIds: ids.join(","),
        xsgbwd: this.formData.fileIds,
        rejectReason: "" // 不再使用
      };
      
      console.log("驳回数据:", rejectData);
      
      // 调用后台驳回方法
      let result = fco.callJava().class("Xsxx").method("rejectClose").params().map(rejectData).send();
      console.log("驳回结果:", result);
      
      if (result && result.data && result.data.code == 200) {
        this.successMsg("驳回成功，线索已重新分配");
        // 延迟关闭弹窗并刷新，确保用户能看到成功提示
        setTimeout(() => {
          fus.closeDialog("线索关闭");
          location.reload();
        }, 1500);
      } else {
        this.$message.error(result && result.data ? result.data.errorMsg : "驳回失败");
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
  white-space: nowrap !important;
  display: inline-block !important;
  word-break: keep-all !important;
  line-height: 1.5;
  width: 100%;
  overflow: hidden;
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
  display: inline-block !important;
  word-break: keep-all !important;
  line-height: 1.5 !important;
  width: 100% !important;
  overflow: hidden !important;
}

:deep(.el-upload__tip span) {
  display: inline !important;
  white-space: nowrap !important;
}

/* 按钮组样式 */
.button-group {
  display: flex;
  gap: 10px;
  align-items: center;
}

.button-group .el-button {
  margin-left: 0 !important;
}

/* 必填字段样式 */
.el-form-item.is-required .el-form-item__label::before {
  content: '*';
  color: #f56c6c;
  margin-right: 4px;
}
</style>