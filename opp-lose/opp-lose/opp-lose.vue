<template>
  <div>
    <el-form :label-position="labelPosition" label-width="50%" style="width: 600px;">
      <el-form-item label="请选择关闭原因:" style="text-align: center;">
        <el-select v-model="value" placeholder="请选择" style="width: 300px;" :disabled="value_disabled">
          <el-option
              v-for="item in options"
              :key="item.value"
              :label="item.label"
              :value="item.value">
          </el-option>
        </el-select>
      </el-form-item>
      <el-form-item label="竞争对手：" v-if="value=='6-关闭（参与投标丢标）'" style="text-align: center;">
        <el-select v-model="hhxgf" clearable size="small" placeholder="请选择" style="width: 300px;">
          <el-option
              v-for="item in hhxgfoptions"
              :key="item.value"
              :label="item.label"
              :value="item.value">
          </el-option>
        </el-select>
      </el-form-item>
      <!-- <el-form-item label="竞争对手：" v-if="value=='6-关闭（参与投标丢标）'" style="text-align: center;">
          <el-input
                  placeholder="请输入内容"
                  v-model="jzds"
                  style="width: 300px;">
          </el-input>
      </el-form-item> -->
      <el-form-item label="竞争对手中标金额：" v-if="value=='6-关闭（参与投标丢标）'" style="text-align: center;">
        <el-input
            placeholder="请输入内容"
            v-model="jzdszbje"
            style="width: 300px;"
            @input="jzdszbje=jzdszbje.replace(/[^0-9.]/g,'')">
        </el-input>
      </el-form-item>
      <el-form-item label="丢标原因：" v-if="value=='6-关闭（参与投标丢标）'" style="text-align: center;">
        <el-select v-model="dbyy" clearable size="small" placeholder="请选择" style="width: 300px;">
          <el-option
              v-for="item in dbyyoptions"
              :key="item.value"
              :label="item.label"
              :value="item.value">
          </el-option>
        </el-select>
      </el-form-item>
      <el-form-item label="重复商机号：" v-if="value=='6-关闭（商机重复作废）'" style="text-align: center;">
        <el-input
            placeholder="请输入内容"
            v-model="cfsjh"
            style="width: 300px;">
        </el-input>
      </el-form-item>
      <el-form-item label="商机重复原因：" v-if="value=='6-关闭（商机重复作废）'" style="text-align: center;">
        <el-input
            placeholder="请输入内容"
            v-model="sjcfyy"
            style="width: 300px;">
        </el-input>
      </el-form-item>
      <el-form-item label="赢/失单分析：" v-if="value=='丢单'" style="text-align: center;">
        <el-input
            placeholder="请输入内容"
            v-model="ysdfx"
            type="textarea"
            style="width: 300px;">
        </el-input>
      </el-form-item>
      <el-form-item style="text-align: center;">
        <el-button type="primary" @click="save">提交</el-button>
      </el-form-item>
    </el-form>
  </div>
</template>
<script>
import axios from "../../utils/http";

export default {
  name: "opp-lose",
  props: {
    elePropObj: {
      type: Object,
      default: () => ({}),
    },
    eleEventObj: {
      type: Object,
      default: () => ({}),
    },
  },
  data() {
    return {
      test: true,
      labelPosition: 'center',
      formLabelAlign: {
        name: '',
        region: '',
        type: ''
      },
      options: [],
      allOptions: [{
        value: '6-关闭（参与投标丢标）',
        label: '6-关闭（参与投标丢标）'
      }, {
        value: '6-关闭（商机重复作废）',
        label: '6-关闭（商机重复作废）'
      }, {
        value: '6-关闭（知悉但未参与投标）',
        label: '6-关闭（知悉但未参与投标）'
      }, {
        value: '6-关闭（项目取消或停建）',
        label: '6-关闭（项目取消或停建）'
      },{
        value: '6-关闭（业务严重不匹配）',
        label: '6-关闭（业务严重不匹配）'
      }],
      sjzt: '',
      value: '',
      value_disabled : false,
      //jzds: '',
      jzdszbje: '',
      dbyy: '',
      dbyyoptions: [],
      hhxgf:'',
      hhxgfoptions:[],
      cfsjh: '',
      sjcfyy:'',
      ysdfx: '',
      componentInfo: {
        component: "opp-lose",
        compName: "商机关闭（杭和）",
        icon: "#icon-anniu",
        sort: 1,
        bizType: "自定义组件",
        compDesc: "商机关闭（杭和）",
        category: "private",
      },
      style: {
        unit: "px",
        width: 1200,
        height: 800,
        top: 0,
        left: 0,
        rotate: 0,
        opacity: 1,
      },
      styleOption: {
        unit: {
          lable: "单位",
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
        defaultValue: "自定义组件",
        type: "primary",
        fontSize: 16,
        functionContent: `function test(conext,value) {
				let requestParams = {
					className: "", // 类名 string
					methodName: "", // 方法名 string
					params: [], // 请求参数
				};
				return requestParams;
			}`,
        handleComponentId: "",
        axiosAddres: "https://ap1.apis.cloudcc.cn/api/openCall/common",
        className: "",
      },
      // 属性标签页
      propOption: {
        className: {
          lable: "tailwind样式，'cc-'开头,多个空格隔开",
          type: 'input'
        },
        defaultValue: {
          lable: '默认值',
          type: 'defaultValueInput'
        },
        type: {
          lable: '主题',
          type: 'option',
          options: [
            {
              value: 'primary',
              label: 'primary'
            },
            {
              value: 'success',
              label: 'success'
            },
            {
              value: 'info',
              label: 'info'
            },
            {
              value: 'warning',
              label: 'warning'
            },
            {
              value: 'danger',
              label: 'danger'
            }
          ]
        },
        fontSize: {
          lable: '字号',
          type: 'input',
          inputType: 'number'
        },
        handleComponentId: {
          lable: '调用组件ID,使用英文逗号分隔',
          type: 'input'
        },

        /**
         * 使用方法
         * let name =  eval("(false || " + this.eleEventObj.functionContent + ")");
         * name()
         **/
        functionContent: {
          lable: '自定义回调( 可用可不用 )',
          type: 'code'
        },
        axiosAddres: {
          lable: '网络请求地址',
          type: 'code'
        }
      },
      events: {
        myCreated: `function created(_this) {
				// _this即this,本组件的vue实例
			}`,
        myMounted: `function mounted(_this) {
				// _this即this,本组件的vue实例
			}`,
        myDestroyed: `function destroyed(_this) {
				// _this即this,本组件的vue实例
			}`,
        myMouseover: `function myMouseover(_this) {
				// _this即this,本组件的vue实例
			}`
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
    };
  },
  created() {
    this.loadTable();
    this.loadTableHhxgf();
  },
  mounted() {
   let jieduan= $CCDK.CCDetail.getDetail('jieduan').value
   if(jieduan==='2-立项'){
    alert("当前阶段不允许关闭！");
    window.location.reload();
   }
  },
  destroyed() {
  },
  methods: {
    async loadTable() {
      console.log("=====" + localStorage.getItem("detailRecordId"));
      try{
        this.propObj.axiosAddres=window.$CCDK.CCConfig.getSvc()['ccex-apitsf']+"/api/openCall/common";
      }catch (e) {
        e;
      }
      var pps = {};
      pps.className = 'HHJdtj';
      pps.methodName = 'hhddyyselect';
      pps.params = [
        {
          argType: "java.lang.String",
          argValue: localStorage.getItem("detailRecordId")||''
        }
      ];
      axios
          .postLight(this.propObj.axiosAddres, pps)
          .then((res) => {
            if (res.data.Success) {
              var sjjieduan = res.data.sjjieduan;
              this.sjzt = res.data.sjzt;
              if(sjjieduan.indexOf("6")>=0){
                alert("当前阶段不允许关闭！");
                window.location.reload();
              }
              this.dbyyoptions = res.data.dbyydata;
              
              if(this.sjzt != "审核通过"){
                this.options = this.allOptions.filter(item => item.value === '6-关闭（业务严重不匹配）');
                this.value = "6-关闭（业务严重不匹配）";
                this.value_disabled = true;
              } else {
                this.options = this.allOptions.filter(item => item.value !== '6-关闭（业务严重不匹配）');
                this.value_disabled = false;
              }
            } else {
              this.$message.success(res.data.msg);
            }
          }).catch((err) => {
        this.$message.error(err);
      });
    },
    async loadTableHhxgf() {
      //console.log("====="+localStorage.getItem("detailRecordId"));
      var pps = {};
      pps.className = 'HHJdtj';
      pps.methodName = 'hhxgfselect';
      pps.params = [
        {
          argType: "java.lang.String",
          argValue: localStorage.getItem("detailRecordId")
        }
      ];
      axios
          .postLight(this.propObj.axiosAddres,pps)
          .then((res) => {
            if (res.data.Success) {
              var hhxgfarr = [];
              hhxgfarr = res.data.hhxgfdata;
              console.log(hhxgfarr);
              if(hhxgfarr!=[] && hhxgfarr!=null && hhxgfarr!=undefined && hhxgfarr!=""){
                this.hhxgfoptions = hhxgfarr;
              }
            } else {
              this.$XModal.message({ content: res.data.msg, status: 'error',zIndex:99999 })
            }
          }).catch((err) => {
        this.$XModal.message({ content: err, status: 'error',zIndex:99999 })
      });
    },
    //保存
    async save() {
      let value = this.value;
      if (value == "") {
        this.$message({
          message: '请选择关闭阶段',
          type: 'warning'
        });
        return;
      }
      if (value == "6-关闭（参与投标丢标）") {
        if(this.hhxgf==""){
          this.$message({
            message: '请选择杭和相关方',
            type: 'warning'
          });
          return;
        }
        // if (this.jzds == "") {
        //     this.$message({
        //         message: '请填写竞争对手',
        //         type: 'warning'
        //     });
        //     return;
        // }
        if (this.jzdszbje == "") {
          this.$message({
            message: '请填写竞争对手中标金额',
            type: 'warning'
          });
          return;
        }
        if (this.dbyy == "") {
          this.$message({
            message: '请选择丢标原因',
            type: 'warning'
          });
          return;
        }
      } else if (value == "6-关闭（商机重复作废）") {
        if (this.cfsjh == "") {
          this.$message({
            message: '请填写重复商机号',
            type: 'warning'
          });
          return;
        }
        if(this.sjcfyy==""){
          this.$message({
            message: '请填写商机重复原因',
            type: 'warning'
          });
          return;
        }
      } else if (value == "丢单") {
        if (this.ysdfx == "") {
          this.$message({
            message: '请填写赢/失单分析',
            type: 'warning'
          });
          return;
        }
      }
      var pps = {};
      pps.className = 'HHJdtj';
      pps.methodName = 'updatejd';
      pps.params = [
        {
          argType: "java.lang.String",
          argValue: localStorage.getItem("detailRecordId")
        }, {
          argType: "java.lang.String",
          argValue: value
        }, {
          argType: "java.lang.String",
          argValue: this.hhxgf
          // }, {
          //     argType: "java.lang.String",
          //     argValue: this.jzds
        }, {
          argType: "java.lang.String",
          argValue: this.jzdszbje
        }, {
          argType: "java.lang.String",
          argValue: this.dbyy
        }, {
          argType: "java.lang.String",
          argValue: this.cfsjh
        }, {
          argType: "java.lang.String",
          argValue: this.sjcfyy
        }, {
          argType: "java.lang.String",
          argValue: this.ysdfx
        }, {
          argType: "java.lang.String",
          argValue: "其他"
        }
      ];
      this.$loading({
        lock: true, // 是否禁止背景滚动，默认为false
        text: 'Loading', // 加载文本提示，默认为'Loading'
        spinner: 'el-icon-loading', // 加载图标类型，默认为'el-icon-loading'
        background: 'rgba(0, 0, 0, 0.7)' // 遮罩层背景颜色，默认为'rgba(0, 0, 0, 0.7)'
      })
      axios
          .postLight(this.propObj.axiosAddres, pps)
          .then((res) => {
            console.log(res.data);
            if (res.data.Success) {
              this.$message({
                type: "success",
                message: res.data.msg,
                onClose: () => {
                  window.location.reload();
                }
              });

            } else {
              this.$message.error(res.data.msg);
              this.$loading().close();
            }
          }).catch((err) => {
        this.$message.error(err);
      });
    },
  },
};
</script>
<style scoped>
.accountTeam {
  height: 100%;
  width: 100%;
  padding: 1em 0em !important;
}
</style>