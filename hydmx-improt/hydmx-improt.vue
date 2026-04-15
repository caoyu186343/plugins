<template>
  <div>
    <el-row style="margin-top: -20px;">
      <el-col style="text-align: left;padding:0.5em 0;">
        <p>导入说明：</p>
        <p>1、请先点击导出按钮导出货运单明细信息。&nbsp;&nbsp; 2、修改导出数据中的实际交货数量后在此页面上传，只能修改实际交货数量列。&nbsp;&nbsp;
          3、点击上传文件选择上传文件，选择要导入的excel。
        </p>
        <p style="color:red;">注意：</p>
        <p style="color:red;">只能修改实际交货数量，其它列请不要修改</p>
      </el-col>
    </el-row>
    <el-row>
      <el-col :span="6">
        <el-upload :auto-upload="false" action="#" :on-change="handleImport" :show-file-list="false" accept=".xls,.xlsx"
          class="upload-btn">
          <el-button type="primary" size="mini">点击上传</el-button>
        </el-upload>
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
import * as XLSX from 'xlsx';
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
        //default: () => ({ username: "lijun1@cloudcc.com", password: "cloudcc2022" }),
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
        isLocal: false,
        fullscreenLoading: false,
        componentInfo: {
          component: "hydmx-improt",
          compName: "货运单明细导入",
          icon: "#icon-anniu",
          sort: 1,
          bizType: "自定义组件",
          compDesc: "货运单明细导入",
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
          username: "sandbox.dev@hollysys.com",
          password: "Admin2023!",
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
          { label: '发运单号', prop: 'fydh' },
          { label: '记录类型', prop: 'recordtypename' },
          { label: '发运类型', prop: 'zfylx' },
          { label: '货运单状态', prop: 'zhydzt' },
          { label: '明细编号', prop: 'name' },
          { label: '物料号', prop: 'matnr' },
          { label: '备注', prop: 'zbz' },
          { label: '规格型号', prop: 'ggxh' },
          {label:'实际已交货量（按销售单位）',prop:'lfimg'},
          {label:'实际收货数量',prop:'sjshsl'},
          {label:'发运计划数量',prop:'fyjhsl'},
          {label:'单位',prop:'dw'},
          {label:'序列号',prop:'sernr'},
          {label:'包装标准',prop:'zbzbz'},
          {label:'箱号',prop:'zxh'}
        ],
        keyMap: {
          发运单号: 'fydh',
          记录类型: 'recordtypename',
          发运类型: 'zfylx',
          货运单状态: 'zhydzt',
          明细编号: 'name',
          物料号: 'matnr',
          备注: 'zbz',
          规格型号: 'ggxh',
          实际收货数量: 'sjshsl',
          发运计划数量: 'fyjhsl',
          单位: 'dw',
          序列号: 'sernr',
          包装标准: 'zbzbz',
          箱号: 'zxh'
        },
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

        XLSX.writeFile(workbook, '货运单明细模板.xlsx');
      },

      async handleImport(file) {

        this.tableData = [];
        const workbook = XLSX.read(await this.readFileAsync(file.raw), { type: 'array' });

        // 校验模板
        const sheet = workbook.Sheets[workbook.SheetNames[0]];
        const expectedHeaders = this.tableColumns.map(column => column.label);
        //console.log(expectedHeaders);
       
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
     
        //这里只会取有值的数据
       // console.log(importedData);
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
      //  console.log(this.tableData)

        let lcbrkSap = {
          className: 'KxdToSRMUtil',
          methodName: 'UpdateSjsl',
          params: [
            {
              argType: 'java.lang.String',
              argValue: JSON.stringify(this.tableData)
            }
          ],
        }
        this.getAxios(
          window.$CCDK.CCConfig.getSvc()['ccex-apitsf'] + '/api/openCall/common',
          lcbrkSap,
          (res) => {
            if (res.returnInfo){
              this.errorMsg(res.returnInfo);
            } else {
              this.successMsg("导入成功");
              fus.closeDialog("导入开箱单实际收货");
              //document.querySelector('[devid="refresh-btn"]').click();
            }
          })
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
        
        if (this.isEmpty(xsObj.fydh)) {
          this.errorMsg("发运单号不能为空");
          return false;
        }
        if (this.isEmpty(xsObj.name)) {
          this.errorMsg("明细编码不能为空");
          return false;
        }
        if (this.isEmpty(xsObj.matnr)) {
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