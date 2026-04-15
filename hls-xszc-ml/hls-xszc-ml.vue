<template>
  <div>
    <el-form label-position="right" label-width="100px" :model="gjxx">
      <el-form-item label="线索负责人">
        <el-select v-model="gjxx.xsfzr" filterable remote reserve-keyword :remote-method="loadr" :loading="loading"
        placeholder="请选择" style="width: 350px;">
          <el-option v-for="item in xsfzrOptions" :key="item.value" :label="item.label" :value="item.value">
          </el-option>
        </el-select>
      </el-form-item>
      
      <el-form-item>
        <el-button type="primary" @click="onSubmit" size="small">提交</el-button>
      </el-form-item>
    </el-form>

  </div>
</template>

<script>
import axios from "../../utils/http";
import { fengerUtils as fus } from "../../utils/fengerUtils";
import { fccopen as fco } from "../../utils/fccopen";

export default
  {
    name: "hls-xszc-ml",
    props: {
      elePropObj: {
        type: Object,
        default: () => ({
          username: "lijun1@cloudcc.com",
          password: "cloudcc2022"
        }),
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
          component: "hls-xszc-ml",
          compName: "线索转出模态框",
          icon: "#icon-anniu",
          sort: 1,
          bizType: "自定义组件",
          compDesc: "弹出线索转出的模态框",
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
        gjxx: {
          xsfzr: "",
          id: "",
          pdzt:""
        },
        xsfzrOptions: [],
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
      // this.isLocal = fus.isLocal();
    },
    mounted() {
      
      this.loadXsfzr();
      this.initXsfzr();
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
      loadXsfzr() {
        fco.init().username(this.elePropObj.username).password(this.elePropObj.password).init();
        let fcs = this.changeFcs();
        let xId = fus.getDetailId();
        this.xsfzrOptions = fcs.cqlQuery("ccuser", `SELECT id AS value, CONCAT(employeenum, '-', name, '-', bmmc) AS label FROM ccuser WHERE is_deleted = 0 and isusing=1 AND id = (select ownerid from xsxx where id ='${xId}')`);
      },
      loadr(query) {
        let fcs = this.changeFcs();
        if (this.isEmpty(query)) {
          
        } else {
          this.xsfzrOptions = fcs.cqlQuery("ccuser", `select id as value, CONCAT(employeenum ,'-',name,'-',bmmc) as label from ccuser where is_deleted = 0 and isusing=1 and CONCAT(employeenum ,'-',name,'-',bmmc) is not null and  name like '%${query}%' limit 10`);
        }
      },


      initXsfzr(){
        let fcs = this.changeFcs();
        let oppId = fus.getDetailId();
        let opp = fcs.cqlQuery("xsxx",`select * from xsxx where id = '${oppId}'`);
        let xsfzr = opp[0].xsfzr;
        let pdzt = opp[0].zt;
        this.gjxx.pdzt = pdzt;
        if(!this.isEmpty(xsfzr)){
          this.gjxx.xsfzr = xsfzr;
        }
      },

      onSubmit() {
        if (this.gjxx.pdzt==="确认跟进") {
          this.errorMsg("确认跟进状态禁止转出！");
          return;
        }
        if (this.isEmpty(this.gjxx.xsfzr)) {
          this.errorMsg("线索负责人不能为空");
          return;
        } else {
          let oppId = fus.getDetailId();
          if (!this.isEmpty(oppId)) {
            this.gjxx.id = oppId;
            let result = fco.callJava().class("XsxxUtil").method("zc").params().map(this.gjxx).send();
            if (result.data.code == 200) {
              this.successMsg("转出成功");
              fus.closeDialog("线索转出");
              setTimeout(function() {
                location.reload();
              }, 1000);
            } else {
              this.$message.error(result.data.returnInfo);
            }
          }
        }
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
</style>