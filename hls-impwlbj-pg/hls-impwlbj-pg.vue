<template>
  <div>
    <el-row style="margin-top: -20px;">
      <el-col style="text-align: left;padding:0.5em 0;">
        <p>导入说明：</p>
        <p>1、点击下方下载导入模板。&nbsp;&nbsp; 2、在下载的excel中填写您要导入信息。&nbsp;&nbsp;
          3、点击上传文件选择物料表价文件，选择要导入的excel。
        </p>
        <p style="color:red;">注意：</p>
        <p style="color:red;">无法导入物料类型为外购品ZROH、低值易耗品ZLAG的物料</p>
      </el-col>
    </el-row>
    <el-row>
      <el-col :span="6">
        <el-button @click="generateTemplate" size="mini">下载导入模板</el-button>
      </el-col>
      <el-col :span="6">
        <el-upload :auto-upload="false" action="#" :on-change="handleImport" :show-file-list="false" accept=".xls,.xlsx"
          class="upload-btn">
          <el-button type="primary" size="mini">点击上传</el-button>
        </el-upload>
      </el-col>
    </el-row>

    <el-row v-if="importProgressText" style="margin: 8px 0 12px;">
      <el-col>
        <div class="import-progress" :class="{ 'is-error': importFailed }">{{ importProgressText }}</div>
      </el-col>
    </el-row>

    <el-table :data="tableData" ref="table" style="width: 98%" stripe size="mini" :max-height="340">
      <el-table-column v-for="column in tableColumns" :key="column.prop" :label="column.label" :prop="column.prop"
        :show-overflow-tooltip="true" min-width="120px"></el-table-column>
    </el-table>
  </div>
</template>

<script>
import axios from "../../utils/http";
import { fengerUtils as fus } from "../../utils/fengerUtils";
import { fccopen as fco } from "../../utils/fccopen";
import XLSX from 'xlsx';
export default
  {
    name: "dev-button",
    props: {
      elePropObj: {
        type: Object,
        // default: () => ({
        //   username: "lijun1@cloudcc.com",
        //   password: "cloudcc2022"
        // }),
        default: () => ({ username: "lijun1@cloudcc.com", password: "cloudcc2022" }),
        // default: () => ({ username: "sandbox.dev@hollysys.com", password: "Admin2023!" }),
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
        isLocal: false,
        fullscreenLoading: false,
        componentInfo: {
          component: "hls-impwlbj-pg",
          compName: "物料表价导入页面",
          icon: "#icon-anniu",
          sort: 1,
          bizType: "自定义组件",
          compDesc: "物料表价导入",
          /* 组件分类：
           * public: 公开组件（其他组织可见）
           * private：私有组件（自己组织可见）
           * beta：组件测试版本
           */
          category: "private", // public  private
        },
        style: {
          unit: "px",
          width: 600,
          height: 300,
          top: 0,
          left: 0,
          rotate: 0,
          opacity: 1,
        },
        styleOption: {
          unit: {
            lable: "label.custom.unit",
            type: "option",
            options: [
              {
                value: "px",
                label: "像素",
              },
              {
                value: "%",
                label: "百分比",
              },
              {
                value: "hw",
                label: "视口",
              },
            ],
          },
          width: {
            lable: "宽",
            type: "input",
            inputType: "number",
          },
          height: {
            lable: "高",
            type: "input",
            inputType: "number",
          },
          top: {
            lable: "y 坐标",
            type: "input",
            inputType: "number",
          },
          left: {
            lable: "x 坐标",
            type: "input",
            inputType: "number",
          },
        },
        propObj: {
          id: "",
          pageApi: "createPage",
          defaultValue: "按钮-dev",
          type: "primary",
          fontSize: 16,
          username: "lijun1@cloudcc.com",
          password: "cloudcc2022",
          functionContent: `function test(conext,value) {
            alert(JSON.stringify(value.getObject()))
        }`,
          handleComponentId: "",
          axiosAddres: "http://localhost:8080/api/pc/1.0/school/add",
          className: "",
        },
        propOption: {
          username: {
            lable: "管理员账号",
            type: "input",
          },
          password: {
            lable: "管理员密码",
            type: "input",
          },
          className: {
            lable: "tailwind样式，'cc-'开头,多个空格隔开",
            type: "input",
          },
          defaultValue: {
            lable: "默认值",
            type: "defaultValueInput",
          },
          type: {
            lable: "主题",
            type: "option",
            options: [
              {
                value: "primary",
                label: "primary",
              },
              {
                value: "success",
                label: "success",
              },
              {
                value: "info",
                label: "info",
              },
              {
                value: "warning",
                label: "warning",
              },
              {
                value: "danger",
                label: "danger",
              },
            ],
          },
          fontSize: {
            lable: "字号",
            type: "input",
            inputType: "16",
          },
          handleComponentId: {
            lable: "组件ID,使用英文逗号分隔",
            type: "input",
          },
          functionContent: {
            lable: "方法体",
            type: "code",
          },
          axiosAddres: {
            lable: "网络请求地址",
            type: "code",
          },
        },
        events: {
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
        },
        eventsOption: {
          myCreated: {
            lable: "创建：",
            type: "code",
          },
          myMounted: {
            lable: "显示：",
            type: "code",
          },
          myDestroyed: {
            lable: "销毁：",
            type: "code",
          },
          myMouseover: {
            lable: "鼠标移入：",
            type: "code",
          },
        },
        animations: [],
        groupStyle: {},
        isLock: false,


        tableData: [],
        tableColumns: [
          // { label: '姓名', prop: 'name' },
          // { label: '年龄', prop: 'age' },
          // { label: '邮箱', prop: 'email' },
          {label:'物料编码',prop:'cpdm'},
          {label:'物料表价',prop:'bj'}
        ],
        keyMap: {
          // 姓名: 'name',
          // 年龄: 'age',
          // 邮箱: 'email',
          物料编码: 'cpdm',
          物料表价: 'bj'
        },
        batchSize: 100,
        importProgressText: '',
        importFailed: false,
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
      this.isLocal = fus.isLocal();
    },
    mounted() {
      fco.init().username(this.elePropObj.username).password(this.elePropObj.password).init();
    },
    destroyed() {
      let myDestroyed = eval(
        "(false || " + this.eleEventObj.myDestroyed + ")"
      );
      myDestroyed(this)
    },
    methods: {
      myMouseover() {
        let mouseoverEvent = eval(
          "(false || " + this.eleEventObj.myMouseover + ")"
        );
        mouseoverEvent(this)
      },
      handleClick() {
        if (
          null == this.elePropObj.handleComponentId ||
          "" == this.elePropObj.handleComponentId
        ) {
          return;
        }
        let components = this.elePropObj.handlComponentId
          .split(",")
          .map((item) => {
            return this.$Components.get(item);
          });
        let test = eval("(false || " + this.elePropObj.functionContent + ")");
        // 接收请求体，访问接口
        let body = test(
          this.$Components.get(this.elePropObj.pageApi),
          ...components
        );
        if (this.elePropObj.axiosAddres && body) {
          this.handleAxios(this.elePropObj.axiosAddres, body);
        }
      },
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
          },
          insert(table, one) {
            let result = fco.open().insert(table).value(one).execute();
            return { result, returnInfo: fco.message };
          },
          delete(table, ids) {
            let result = fco.open().delete(table).ids(ids).execute();
            return { result, returnInfo: fco.message };
          }
        };
      },


      generateTemplate() {
        // 从表格列数据生成导入模板
        const templateHeaders = this.tableColumns.map(column => column.label);

        // 创建导入模板
        const worksheet = XLSX.utils.aoa_to_sheet([templateHeaders]);

        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, '导入模板');

        XLSX.writeFile(workbook, '物料表价导入模板.xlsx');
      },

      async handleImport(file) {
        this.tableData = [];
        this.importProgressText = '';
        this.importFailed = false;
        const workbook = XLSX.read(await this.readFileAsync(file.raw), { type: 'array' });

        // 校验模板
        const sheet = workbook.Sheets[workbook.SheetNames[0]];
        const expectedHeaders = this.tableColumns.map(column => column.label);

        const headers = [];
        for (const cell in sheet) {
          if (cell[0] === '!') continue;
          headers.push(sheet[cell].v);
        }

        // 检查是否符合模板
        const isTemplateValid = expectedHeaders.every(header => headers.includes(header));
        if (!isTemplateValid) {
          this.$message.error('导入的Excel不符合模板要求');
          return;
        }

        // 处理导入的数据
        const importedData = XLSX.utils.sheet_to_json(sheet, { header: expectedHeaders });

        // 在这里进行进一步的数据校验或处理
        var isError = false;
        importedData.slice(1).forEach(item => {
          const newObj = this.changeObjectKeys(item, this.keyMap);
          if (this.checkRules(newObj)) {
            // newObj.fbsj = this.convertExcelDate(newObj.fbsj);
            this.tableData.push(newObj);
          } else {
            this.tableData = [];
            isError = true;
          }
        })
        if (isError) {
          return;
        }
        console.log(this.tableData)
        const batchResult = await this.submitTableDataInBatches(this.tableData);
        if (batchResult.failedBatches === 0) {
          this.importFailed = false;
          this.importProgressText = `导入完成，共${batchResult.total}条，${batchResult.totalBatches}批全部成功`;
          this.successMsg(`导入完成，共${batchResult.total}条，${batchResult.totalBatches}批全部成功`);
          fus.closeDialog("物料表价导入");
          const refreshBtn = document.querySelector('[devid="refresh-btn"]');
          if (refreshBtn) {
            refreshBtn.click();
          }
        } else {
          this.importFailed = true;
          const errorSummary = batchResult.batchErrors
            .map(item => `第${item.batchNo}批：${item.errorReason}`)
            .join('；');
          this.importProgressText = `导入完成，共${batchResult.total}条，成功${batchResult.successCount}条，失败${batchResult.failedCount}条，失败批次：${errorSummary}`;
          this.errorMsg(`导入完成，成功${batchResult.successCount}条，失败${batchResult.failedCount}条，失败批次：${errorSummary}`);
        }
      },

      readFileAsync(file) {
        return new Promise((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = (event) => resolve(event.target.result);
          reader.onerror = (error) => reject(error);
          reader.readAsArrayBuffer(file);
        });
      },

      changeObjectKeys(obj, keyMap) {
        const newObj = {};
        Object.keys(obj).forEach((key) => {
          const newKey = keyMap[key] || key;
          newObj[newKey] = obj[key];
        });
        return newObj;
      },

      checkRules(xsObj) {

        // if (this.isEmpty(xsObj.name)) {
        //   this.errorMsg("项目标题不能为空");
        //   return false;
        // }
        if (this.isEmpty(xsObj.cpdm)) {
          this.errorMsg("物料编码不能为空");
          return false;
        }
        return true;
      },
      /**
       * 网络请求
       */
      handleAxios(path, params) {
        this.fullscreenLoading = true;
        axios
          .postLight(path, params)
          .then(
            (res) => {
              this.fullscreenLoading = false;

              if (res.returnCode == 200 || "1" == res.returnCode) {
                this.$message({
                  message: "提交成功",
                  type: "success",
                });
              }
            },
            (err) => {
              this.fullscreenLoading = false;
              this.$message({
                message: err,
                type: "error",
              });
            }
          )
          .catch((error) => {
            this.fullscreenLoading = false;
            this.$message({
              message: error,
              type: "error",
            });
          });
      },
      isEmpty(value) {
        if (fus.notEmpty(value)) {
          return false;
        } else {
          return true;
        }
      },
      successMsg(msg) {
        this.$message({
          message: msg,
          type: 'success',
          offset: 50
        });
      },
      errorMsg(msg) {
        this.$message({
          message: msg,
          type: 'error',
          offset: 50
        });
      },
      convertExcelDate(excelDate) {
        var date = new Date((excelDate - 25569) * 86400 * 1000);
        var year = date.getFullYear();
        var month = ("0" + (date.getMonth() + 1)).slice(-2);
        var day = ("0" + date.getDate()).slice(-2);
        return year + "/" + month + "/" + day;
      },
      splitBatches(list, batchSize) {
        const batches = [];
        for (let index = 0; index < list.length; index += batchSize) {
          batches.push(list.slice(index, index + batchSize));
        }
        return batches;
      },
      buildImportPayload(list) {
        return {
          className: 'WlsyspUtils',
          methodName: 'insertOrUpdate',
          params: [
            {
              argType: 'java.lang.String',
              argValue: JSON.stringify(list)
            }
          ],
        };
      },
      async postCommonOpenCall(params) {
        this.fullscreenLoading = true;
        try {
          const res = await axios.postLight(
            window.$CCDK.CCConfig.getSvc()['ccex-apitsf'] + '/api/openCall/common',
            params
          );
          return res;
        } finally {
          this.fullscreenLoading = false;
        }
      },
      async submitTableDataInBatches(list) {
        const batches = this.splitBatches(list, this.batchSize);
        let successCount = 0;
        let failedCount = 0;
        let failedBatches = 0;
        const batchErrors = [];

        for (let index = 0; index < batches.length; index++) {
          const batch = batches[index];
          const batchNo = index + 1;
          this.importFailed = false;
          this.importProgressText = `正在导入第 ${batchNo}/${batches.length} 批，共${batch.length}条`;
          try {
            const res = await this.postCommonOpenCall(this.buildImportPayload(batch));
            if (res.returnInfo) {
              failedBatches++;
              failedCount += batch.length;
              batchErrors.push({
                batchNo,
                errorReason: res.returnInfo,
              });
              this.importFailed = true;
              this.errorMsg(`第${batchNo}批导入失败，共${batch.length}条：${res.returnInfo}`);
            } else {
              successCount += batch.length;
              this.successMsg(`第${batchNo}批导入成功，共${batch.length}条`);
            }
          } catch (error) {
            failedBatches++;
            failedCount += batch.length;
            batchErrors.push({
              batchNo,
              errorReason: error + '',
            });
            this.importFailed = true;
            this.errorMsg(`第${batchNo}批导入异常，共${batch.length}条：${error}`);
          }
        }

        return {
          total: list.length,
          totalBatches: batches.length,
          successCount,
          failedCount,
          failedBatches,
          batchErrors,
        };
      },
      getAxios(path, params, fun) {
        this.fullscreenLoading = true
        axios
          .postLight(path, params)
          .then(
            (res) => {
              this.fullscreenLoading = false
              fun(res)
            },
            (err) => {
              this.fullscreenLoading = false
              this.$message({
                message: err,
                type: 'error',
              })
            }
          )
          .catch((error) => {
            this.fullscreenLoading = false
            this.$message({
              message: error,
              type: 'error',
            })
          })
      },
    },
  };
</script>
<style scoped>
.el-table {
  background: #fbfdfb;
}

.el-table-column {
  background: #fbfdfb;
}

.upload-btn {
  display: flex;
  justify-content: flex-start;
}
</style>