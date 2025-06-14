<template>
    <div>
      <el-form label-position="right" label-width="100px" :model="gjxx" :rules="rules">
        <el-form-item label="是否业务相关">
          <el-switch v-model="gjxx.qrgj"></el-switch>
        </el-form-item>
        <el-form-item label="装置行业" v-if="this.gjxx.qrgj == true">
          <el-select v-model="gjxx.zzhy" filterable placeholder="请选择" style="width:350px">
            <el-option v-for="item in zzhyOptions" :key="item.dvalue" :label="item.dlabel" :value="item.dvalue">
            </el-option>
          </el-select>
        </el-form-item>
        <!-- <el-form-item label="商机负责人" v-if="this.gjxx.qrgj == true">
          <el-select v-model="gjxx.sjfzr" filterable placeholder="请选择" style="width: 350px;">
            <el-option v-for="item in sjfzrOptions" :key="item.value" :label="item.label" :value="item.value">
            </el-option>
          </el-select>
        </el-form-item> -->
        <el-form-item label="确认业主单位" v-if="this.gjxx.qrgj == true && isshowKh()">
          <el-select v-model="gjxx.qryzdw" filterable remote reserve-keyword :remote-method="loadKh" :loading="loading"
            placeholder="请选择" style="width: 350px;">
            <el-option v-for="item in khOptions" :key="item.value" :label="item.label" :value="item.value">
            </el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="丢弃原因" v-if="this.gjxx.qrgj == false">
          <el-select v-model="gjxx.dqyyselect" filterable placeholder="请选择" style="width:350px">
            <el-option v-for="item in dqyyselectOptions" :key="item.dvalue" :label="item.dlabel" :value="item.dvalue">
            </el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="其他原因说明" v-if="this.gjxx.dqyyselect == '其他' && this.gjxx.qrgj == false">
          <el-input v-model="gjxx.dqyy" type="textarea" autosize placeholder="请输入内容"></el-input>
        </el-form-item>
                <el-form-item label="商机编号" v-if="this.gjxx.dqyyselect == '与已建立的商机重复' && this.gjxx.qrgj == false">
          <el-select v-model="gjxx.cfsjbh" filterable remote reserve-keyword :remote-method="loadsjbh" :loading="loading"
            placeholder="请选择" style="width: 350px;" @change ="loadcjsj()">
            <el-option v-for="item in sjbhOptions" :key="item.value" :label="item.label" :createdate="item.createdate" :value="item.value">
            </el-option>
            
          </el-select>
          
        </el-form-item>
        <el-form-item label="商机创建时间" v-if="this.gjxx.dqyyselect == '与已建立的商机重复' && this.gjxx.qrgj == false">
          <el-input v-model="gjxx.cfsjbhcjsj" type="textarea" disabled="true"></el-input>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="onSubmit" size="small" v-if="this.gjxx.qrgj == true">提交</el-button>
          <el-button type="primary" @click="onCancel" size="small" v-if="this.gjxx.qrgj == false">提交</el-button>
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
      name: "dev-button",
      props: {
        elePropObj: {
          type: Object,
          // default: () => ({
          //   username: "lijun1@cloudcc.com",
          //   password: "cloudcc2022"
          // }),
          default: () => ({ username: "lijun1@cloudcc.com", password: "cloudcc2022" }),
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
            component: "hls-xsgj-ml",
            compName: "跟进线索模态框",
            icon: "#icon-anniu",
            sort: 1,
            bizType: "自定义组件",
            compDesc: "弹出跟进线索的必填信息",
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
          gjxx: {
            zzhy: "",
            // sjfzr: "",
            id: "",
            qrgj: true,
            dqyy: "",
            qryzdw: "",
            dqyyselect:"",
            cfsjbh:"",
            cfsjbhcjsj:""
          },
          dqyyselectOptions: [],
          sjbhOptions: [],
          zzhyOptions: [],
          // sjfzrOptions: [],
          khOptions: [],
          rules: {}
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
        // console.log("当前组件：hls_sczz.vue");
        // this.getsczz();
        this.loadZzhy();
        this.loadKh();
        // fco.init().username(this.elePropObj.username).password(this.elePropObj.password).init();
  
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
        loadZzhy() {
          fco.init().username(this.elePropObj.username).password(this.elePropObj.password).init();
          let fcs = this.changeFcs();
          this.zzhyOptions = fcs.cqlQuery("dataOption", `select dvalue,dlabel from dataOption where dtype= '杭和装置行业' and is_deleted = 0 order by dorder asc`);
          this.dqyyselectOptions = fcs.cqlQuery("dataOption", `select dvalue,dlabel from dataOption where dtype= '线索放弃类型' and is_deleted = 0 order by dorder asc`);
        },
        loadKh(query) {
          let fcs = this.changeFcs();
          if (this.isEmpty(query)) {
            //this.khOptions = fcs.cqlQuery("Account", "select id as value, name as label from Account where is_deleted = 0 and recordtype = '2023E465B90CD0EsVM4N' and id not in ('0012018DCDFCAC74wd6v', '001202307312DF6RbniB', '0012023090D07B4JtAaH', '001202320F6F120YwLk2', '0012023258FB2B13PupW', '0012023260FF965REMbt', '00120232DC6FD75ZsSNj', '00120232FE8A661Iwu9U', '00120233D47C3B9t6K2q', '00120234219ED3AjhdPQ', '00120236AC5E987fhGoK', '00120237D3327C1CTfBQ', '0012023844F707Am5gPz', '00120238474A82ATwvIW', '0012023A0AA8580jhb8C', '0012023A525901ExsBQC', '0012023AF234F79ChY0J', '0012023B790A5E2gE0cx', '0012023C32A7621ygSVl', '0012023C4C24AACNjiOw') and ownerid !='0052023A0629C26G0oM2' limit 20");
          } else {
            this.khOptions = fcs.cqlQuery("Account", `select id as value, name as label from Account where is_deleted = 0 and recordtype = '2023E465B90CD0EsVM4N' and id not in ('0012018DCDFCAC74wd6v', '001202307312DF6RbniB', '0012023090D07B4JtAaH', '001202320F6F120YwLk2', '0012023258FB2B13PupW', '0012023260FF965REMbt', '00120232DC6FD75ZsSNj', '00120232FE8A661Iwu9U', '00120233D47C3B9t6K2q', '00120234219ED3AjhdPQ', '00120236AC5E987fhGoK', '00120237D3327C1CTfBQ', '0012023844F707Am5gPz', '00120238474A82ATwvIW', '0012023A0AA8580jhb8C', '0012023A525901ExsBQC', '0012023AF234F79ChY0J', '0012023B790A5E2gE0cx', '0012023C32A7621ygSVl', '0012023C4C24AACNjiOw') and ownerid !='0052023A0629C26G0oM2' and  name like '%${query}%' limit 20`);
          }
        },
        isshowKh() {
          let fcs = this.changeFcs();
          let oppId = fus.getDetailId();
          let opp = fcs.cqlQuery("xsxx", `select * from xsxx where id = '${oppId}'`);
          console.log(opp[0]);
          let qryzdw = opp[0].qryzdw;
          if (!this.isEmpty(qryzdw)) {
            this.gjxx.qryzdw = qryzdw;
            return false;
          } else {
            return true;
          }
        },
                loadsjbh(query) {
          let fcs = this.changeFcs();
          if (this.isEmpty(query)) {
            
            this.sjbhOptions = [];
          }else{
            this.sjbhOptions = fcs.cqlQuery("Opportunity", `select sjbh  as label,createdate,id   as value from Opportunity where is_deleted = 0 and recordtype in('2024966D8C96587BKjNh','202461107111398AbYVs') and sjbh like '%${query}%' limit 20`);
          }
        },
        loadcjsj() {
          let fcs = this.changeFcs();
          this.gjxx.cfsjbhcjsj = fcs.cqlQuery("Opportunity", `select sjbh  as label,createdate,id,DATE_FORMAT(createdate, '%Y-%m-%d %H:%i:%s') AS formatted_date from Opportunity where is_deleted = 0 and recordtype in('2024966D8C96587BKjNh','202461107111398AbYVs') and id like '%${this.gjxx.cfsjbh}%' `)[0].formatted_date;
        },
        // loadSjfzr() {
        //   let fcs = this.changeFcs();
        //   this.sjfzrOptions = fcs.cqlQuery("ccuser", `select id as value, CONCAT(employeenum ,'-',name) as label from ccuser where is_deleted = 0 and CONCAT(employeenum ,'-',name) is not null`);
        // },
        // getsczz() {
        //   fco.init().username(this.elePropObj.username).password(this.elePropObj.password).init();
        //   let xmid = fus.getDetailId();
        //   let result = fco.callJava().class("Xmsczz").method("getsczz").params().string(xmid).send();
        //   if (result.returnInfo) {
        //     this.$message.error(result.returnInfo);
        //   } else {
        //     this.tableData = result.data.message;
        //   }
        // },
  
        onSubmit() {
          if (this.isEmpty(this.gjxx.zzhy) || this.isEmpty(this.gjxx.qryzdw)) {
            this.errorMsg("装置行业与确认业主单位不能为空");
            return;
          } else {
            let oppId = fus.getDetailId();
            if (!this.isEmpty(oppId)) {
              this.gjxx.id = oppId;
              let result = fco.callJava().class("Xsxx").method("genjin").params().map(this.gjxx).send();
              if (result.data.code == 200) {
                this.successMsg("跟进成功");
                fus.closeDialog("线索跟进");
                // fus.refreshList();
                location.reload();
              } else {
                this.$message.error(result.returnInfo);
              }
            }
          }
        },
        onCancel() {
          let dqyyselectvale = this.gjxx.dqyyselect;
          if(dqyyselectvale && dqyyselectvale!="其他")
          {
              this.gjxx.dqyy = dqyyselectvale;
          }
          if(dqyyselectvale && dqyyselectvale=="与已建立的商机重复")
          {
              let cfsjbhselectvale = this.gjxx.cfsjbh;

              if( cfsjbhselectvale ==undefined || cfsjbhselectvale =='' || cfsjbhselectvale =='' ){
                  this.errorMsg("重复商机号不能为空");
                  return;
              }

          }
          if (this.isEmpty(this.gjxx.dqyy)) {
            this.errorMsg("丢弃原因不能为空");
            return;
          } else {
            if(dqyyselectvale && dqyyselectvale=="其他")
          {
              this.gjxx.dqyy = "其他："+ this.gjxx.dqyy;
          }
            let oppId = fus.getDetailId();
            if (!this.isEmpty(oppId)) {
              this.gjxx.id = oppId;
              let result = fco.callJava().class("Xsxx").method("diuqi").params().map(this.gjxx).send();
              if (result.data.code == 200) {
                this.successMsg("丢弃成功");
                fus.closeDialog("线索跟进");
                // fus.refreshList();
                location.reload();
              } else {
                this.errorMsg(result.data.errorMsg);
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
  <style >
  .el-table {
    background: #fbfdfb;
  }
  
  .el-table-column {
    background: #fbfdfb;
  }
  </style>