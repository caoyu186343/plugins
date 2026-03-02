<template>
  <div class="cc-container">
    <div class="file-download-container">
      <!-- 页面标题 -->

      <!-- 表格 -->
      <el-card class="table-card">
        <el-table
          :data="tableData"
          style="width: 100%"
          border
          stripe
          v-loading="loading"
          class="table-content"
        >
          <!-- 序号列 - 从后端返回 -->
          <el-table-column label="序号" prop="xh" width="80" align="center">
          </el-table-column>

          <!-- 活动列 -->
          <el-table-column label="功能模块" prop="gnmk" min-width="200">
          </el-table-column>

          <el-table-column label="活动" prop="hd" min-width="200">
          </el-table-column>

          <!-- 附件列 -->
          <el-table-column
            label="附件"
            prop="attachment"
            width="180"
            align="center"
          >
            <template slot-scope="scope">
              <div
                v-if="scope.row.attachment && scope.row.attachment.length > 0"
              >
                <div
                  v-for="(file, index) in scope.row.attachment"
                  :key="index"
                  class="file-item"
                >
                  <el-link
                    icon="el-icon-download"
                    type="primary"
                    target="_blank"
                    :href="file.file_url"
                    class="file-link"
                  >
                    {{ file.file_name }}
                  </el-link>
                </div>
              </div>
              <div v-else>
                <span style="color: #c0c4cc">无附件</span>
              </div>
            </template>
          </el-table-column>
        </el-table>
      </el-card>
    </div>
  </div>
</template>

<script>
import { ccservice as cs } from "../../utils/ccservice";
export default {
  data() {
    return {
      componentInfo: {
        component: "selecttemplate-page",

        compName: "selecttemplate-page",

        compDesc: "selecttemplate-page",
      },
      user: {
        username: "sandbox.dev@hollysys.com",
        password: "Admin2023!",
      },
      isLock: false,
      tableData: [],
    };
  },
  async mounted() {
    //cs.trace=true;
    await this.initCCService();
    await this.fetchTableData();
  },
  methods: {
    async fetchTableData() {
      let _this = this;
      this.loading = true;
      try {
        // 模拟API调用
        // const response = await this.$http.get('/api/file-templates');
        let className = "OpportunityUtils";
        let methodName = "selectTemplatePage";
        let detilid = window.$CCDK.CCDetail.getDetailId();
        let params = [
          {
            argType: "java.lang.String",
            argValue: detilid,
          },
        ];
        await window.$CCDK.CCCommon.post(className, methodName, params).then(
          (res) => {
            if (res.result) {
              let result = res.data;
              if (result.sucess) {
                let resultdata = result.data;
                console.log(resultdata);

                _this.tableData = _this.transformData(resultdata);

                console.log(_this.tableData);
              } else {
                this.$message({
                  type: "error",
                  message: result.message,
                });
              }
            } else {
              this.$message({
                type: "error",
                message: resultdata.message,
              });
            }
            _this.loading = false;
          }
        );

        // 模拟后端返回的数据（包含序号）
      } catch (error) {
        this.$message.error("获取数据失败");
        console.error("获取数据错误:", error);
      } finally {
        this.loading = false;
      }
    },
    transformData(originalData) {
      return originalData.map((item) => {
        // 构建附件信息 - 使用name字段作为文件名，生成对应的下载URL
        let attachment = null;
        let fjresult = [];
        if (item.fj) {
          let fjArray = item.fj;
          for (let fjitem of fjArray) {
            let url = cs.getDownloadUrl(fjitem.file_id);
            url = url.replace(
              "https://sandbox.cloudcc.cn/",
              "https://group2-plus.cloudcc.cn/"
            );

            attachment = {
              file_name: fjitem.file_name, // 文件名
              file_id: fjitem.file_id, // 文件ID
              file_url: url,
            };
            fjresult.push(attachment);
          }
        }

        return {
          xh: item.xh, // 序号
          gnmk: item.gnmk, // 功能模块
          hd: item.hd, // 活动
          attachment: fjresult, // 附件信息
        };
      });
    },
    async initCCService() {
      try {
        if (cs.noLogin()) {
          console.log("cslogin", this.user.username, this.user.password);
          await cs.login(this.user.username, this.user.password);
        }

        console.log("ccservice 初始化成功！");
        return true;
      } catch (error) {
        console.error("ccservice 初始化失败：", error);
        return false;
      }
    },
  },
};
</script>
<style lang="scss" scoped>
.cc-container {
  text-align: center;
  padding: 8px;
}

.file-download-container {
  padding: 20px;
  background-color: #f5f7fa;
  min-height: 100%;
}

.download-link {
  color: #409eff;
  text-decoration: none;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  gap: 4px;
}

.download-link:hover {
  color: #66b1ff;
  text-decoration: underline;
}

/* 页面标题样式 */
.page-header {
  text-align: center;
  margin-bottom: 30px;
  padding: 20px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-radius: 8px;
  color: white;
}

.page-title {
  font-size: 28px;
  font-weight: bold;
  margin-bottom: 10px;
}

.page-description {
  font-size: 16px;
  opacity: 0.9;
  margin: 0;
}

.table-content {
  width: 95% !important;
  margin: 10px auto;
}

/* 表格卡片样式 */
.table-card {
  border-radius: 8px;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
}

/* 文件信息样式 */
.file-info {
  margin-top: 5px;
}

.file-size {
  font-size: 12px;
  color: #909399;
}

/* 下载按钮样式 */
.el-button--text {
  color: #409eff;
  font-weight: 500;
}

.el-button--text:hover {
  color: #66b1ff;
  transform: translateY(-1px);
  transition: all 0.3s ease;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .file-download-container {
    padding: 10px;
  }

  .page-title {
    font-size: 24px;
  }

  .page-description {
    font-size: 14px;
  }
}
</style>