<template>
  <div>
    <el-row style="margin-top: -20px;">
      <el-col style="text-align: left;padding:0.5em 0;">
        <p>导入说明：</p>
        <p>1、点击下方下载导入模板。&nbsp;&nbsp; 2、在下载的excel中填写您要导入信息。&nbsp;&nbsp;
          3、点击上传文件选择线索文件，选择要导入的excel。
        </p>
        <p style="color:red;">格式要求：</p>
        <p style="color:red;">预计开建时间:yyyy年;投资预算总额:金额（万元）;预计签约金额:金额（万元）;产品线:DCS(PA);OCS(PA);单位类型:业主单位/设计院/施工方/其他,单位类型为空则联系人相关信息无法导入</p>
      </el-col>
    </el-row>
    <el-row>
      <el-col :span="3">
        <el-button @click="generateTemplate" size="mini">下载导入模板</el-button>
      </el-col>
      <el-col :span="3">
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
          component: "hls-xsdr-pg",
          compName: "线索导入页面",
          icon: "#icon-anniu",
          sort: 1,
          bizType: "自定义组件",
          compDesc: "线索导入",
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

          { label: '项目标题', prop: 'name' },
          { label: '项目网址', prop: 'xmwz' },
          { label: '预算投资总额', prop: 'ystzze' },
          { label: '预计签约金额', prop: 'yjqyje' },
          { label: '合同类型', prop: 'htlx' },
          { label: '产品线', prop: 'cpx' },
          { label: '资金到位情况', prop: 'zjdwqk' },
          { label: '项目性质', prop: 'xmxz' },
          { label: '项目所属行业', prop: 'xmsshy' },
          { label: '设备来源', prop: 'sbly' },
          { label: '预计开建时间', prop: 'yjkjsj' },
          { label: '项目详情', prop: 'xmxq' },
          { label: '所需材料设备', prop: 'sxclsb' },
          { label: '项目进展', prop: 'xmjz' },
          { label: '项目所在地', prop: 'xmszd' },
          { label: '投资性质', prop: 'tzxz' },
          { label: '领域类型', prop: 'lylx' },
          { label: '所属地级市', prop: 'ssdjs' },
          { label: '所属省份', prop: 'sssf' },
          // { label: '预计截止时间', prop: 'yjjzsj' },
          // { label: '发布时间', prop: 'fbsj' },
          { label: '进展阶段', prop: 'jzjd' },
          { label: '主体设计阶段', prop: 'ztsjjd' },
          { label: '具体需求情况', prop: 'jtxqqk' },
          { label: '建设等级', prop: 'jsdj' },
          // { label: '项目编号ID', prop: 'xmbhid' },
          { label: '主体施工阶段', prop: 'ztsgjd' },
          { label: '业主单位名称', prop: 'yzdwmc' },
          { label: '线索来源', prop: 'xsly' },
          { label: '单位类型', prop: 'dwlx' },
          { label: '单位名称', prop: 'dwmc' },
          { label: '联系人', prop: 'lxr' },
          { label: '联系方式', prop: 'lxfs' },
          { label: '职位', prop: 'zw' },
          { label: '职责', prop: 'zz' },
          { label: '部门', prop: 'bm' },

          // Add more columns as needed
        ],
        keyMap: {
          // 姓名: 'name',
          // 年龄: 'age',
          // 邮箱: 'email',
          测试: 'ceshi',
          进展阶段: 'jzjd',
          线索负责人: 'xsfzr',
          设备来源: 'sbly',
          主体施工阶段: 'ztsgjd',
          业主单位联系人以及联系方式: 'yzdwlxr',
          装置行业: 'zzhy',
          建设等级: 'jsdj',
          设计院: 'sjylxr',
          项目所在地: 'xmszd',
          预算投资总额: 'ystzze',
          预计签约金额: 'yjqyje',
          合同类型: 'htlx',
          产品线: 'cpx' ,
          所属地级市: 'ssdjs',
          所需材料设备: 'sxclsb',
          资金到位情况: 'zjdwqk',
          预计开建时间: 'yjkjsj',
          项目详情: 'xmxq',
          状态: 'zt',
          领域类型: 'lylx',
          主体设计阶段: 'ztsjjd',
          发布时间: 'fbsj',
          确认业主单位: 'qryzdw',
          所属省份: 'sssf',
          项目所属行业: 'xmsshy',
          线索来源: 'xsly',
          具体需求情况: 'jtxqqk',
          预计截止时间: 'yjjzsj',
          施工单位联系人以及联系方式: 'sgdwlxr',
          项目进展: 'xmjz',
          投资性质: 'tzxz',
          项目性质: 'xmxz',
          施工单位联系人电话: 'sgdwlxrdh',
          电话: 'dh',
          丢弃原因: 'dqyy',
          联络处经理: 'llcjl',
          一级部门: 'yjbm',
          业主单位联系人电话: 'yzdwlxrdh',
          大区总: 'dqz',
          设计院联系人电话: 'sjylxrdh',
          项目编号ID: 'xmbhid',
          业主单位名称: 'yzdwmc',
          大区副总: 'dqfz',
          设计院名称: 'sjymc',
          施工单位名称: 'sgdwmc',
          版本号: 'bbh',
          推送日期: 'tsrq',
          项目标题: 'name',
          单位类型: 'dwlx',
          单位名称: 'dwmc',
          联系人: 'lxr',
          联系方式: 'lxfs',
          职位: 'zw',
          职责: 'zz',
          部门: 'bm',
          项目网址: 'xmwz'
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

        //创建导入样例的第二个sheet页
        const exampleData = [
          ['', '项目标题', '项目网址', '预算投资总额', '预计签约金额', '合同类型', '产品线', '资金到位情况', '项目性质', '项目所属行业', '设备来源', '预计开建时间', '项目详情', '所需材料设备', '项目进展', '项目所在地', '投资性质', '领域类型', '所属地级市', '所属省份', '进展阶段', '主体设计阶段', '具体需求情况', '建设等级', '主体施工阶段', '业主单位名称', '线索来源', '单位类型', '单位名称', '联系人', '联系方式', '职位', '职责', '部门'],
          ['说明及要求', '填写线索名称，必填', '填写项目网址', '必填，单位为万元，只能填写数字', '必填，单位为万元，只能填写数字', '合同类型', '多个用;隔开', '单位为万元，只能填写数字（可空）', '包含不仅限于：新建、续建、改扩建（可空）', '包含不仅限于：DCS(PA) / OCS(PA)（可空）', '包含不仅限于：已到位、到位、正在落实（可空）', '包含不仅限于：新建、续建、改扩建（可空）', '包含不仅限于：市政、环保、电力、能源工程、制药工程/工业生产建筑、轻工纺织食品/工业生产建筑（可空）', '包含不仅限于：国内采购、国外采购、国内外采购、其他（可空）', '必填，只能填写年份，例如：2024年', '', '', '', '', '包含不仅限于：政府性投资、非政府性投资（可空）', '包含不仅限于：天然气、化学制品、燃气/污水、盐化工/生产基地、食品（可空）', '', '', '包含不仅限于：土建施工、报批立项、主体安装、初步设计、施工招标、正编可研（可空）', '包含不仅限于：设计阶段未能确定、初步/扩初设计已开始、施工图设计已开始、施工图设计已完成、初步设计招标（可空）', '', '包含不仅限于：行业中等标准、行业高标准、行业普通以下标准（可空）', '包含不仅限于：施工单位已确定、施工单位已进场、主体施工招标、主体完成过半、主体施工阶段未确定（可空）', '', '', '1、如不填写此字段，单位名称和联系人信息均无法导入。2、此字段信息只能在以下选项中选择其一填写：业主单位、设计院、施工方、其他', '', '', '', '', '', ''],
          ['样例数据', '线索测试名称', 'https://www.bhi.com.cn/Projects/Project_Details.aspx?id=20240305056198322', '1000000',, '预计签约金额', '合同类型', 'DCS(PA);OCS(PA)', '800000', '新建', 'DCS(PA)', '到位', '新建', '石油化学工程', '国内采购', '2024年', '项目厂区总占地面积约3000亩：1、一期工程占地面积1024亩......', '燃气锅炉、循环机、冷却塔、加压塔等等', '1、手续办理情况：该项目前期手续已完成；2、设计完成情况：该项目设计已完成，由xx公司负责；', '内蒙古自治区巴彦淖尔市乌拉特中旗甘其毛都口岸加工园区', '非政府性投资', '化学制品', '巴彦淖尔市', '内蒙古自治区', '土建施工', '施工图设计已完成', '根据实际情况填写', '行业中等标准', '施工单位已进场', '道恩周氏（青岛）环保新材料有限公司', '中项网', '业主单位', '湖南西酉新材料科技有限公司', '蔡某某', '18800000000', '设计师', '可研工程师', '设计部']
        ];
        const worksheet2 = XLSX.utils.aoa_to_sheet(exampleData);
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, '导入模板');
        // console.log(worksheet2);
        XLSX.utils.book_append_sheet(workbook, worksheet2, '数据样例');

        XLSX.writeFile(workbook, '线索导入模板.xlsx');
      },

      async handleImport(file) {
        this.tableData = [];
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
            newObj.ystzze = newObj.ystzze.toString();
            if (!this.isEmpty(newObj.yjqyje)) {
              newObj.yjqyje = newObj.yjqyje.toString();
            }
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

        const groupedData = [];
        for (const xsitem of this.tableData) {
          let existingGroup = null;

          // 在现有的分组中查找是否存在相同线索的组
          for (const group of groupedData) {
            if (group.name === xsitem.name && group.ystzze === xsitem.ystzze
              && group.yjqyje === xsitem.yjqyje
              && group.htlx === xsitem.htlx
              && group.cpx === xsitem.cpx
              && group.zjdwqk === xsitem.zjdwqk && group.xmwz === xsitem.xmwz
              && group.zjdwqk === xsitem.zjdwqk && group.xmxz === xsitem.xmxz
              && group.xmsshy === xsitem.xmsshy && group.sbly === xsitem.sbly
              && group.yjkjsj === xsitem.yjkjsj && group.xmxq === xsitem.xmxq
              && group.sxclsb === xsitem.sxclsb && group.xmjz === xsitem.xmjz
              && group.xmszd === xsitem.xmszd && group.tzxz === xsitem.tzxz
              && group.lylx === xsitem.lylx && group.ssdjs === xsitem.ssdjs
              && group.sssf === xsitem.sssf && group.jzjd === xsitem.jzjd
              && group.ztsjjd === xsitem.ztsjjd && group.jtxqqk === xsitem.jtxqqk
              && group.jsdj === xsitem.jsdj
              && group.ztsgjd === xsitem.ztsgjd && group.yzdwmc === xsitem.yzdwmc
              && group.xsly === xsitem.xsly) {
              existingGroup = group;
              break;
            }
          }

          if (existingGroup) {
            // 如果已存在该组，将子表字段添加到该组的子表数组中
            //业主单位不为空时，为有效联系人
            if (!this.isEmpty(xsitem.dwlx)) {
              existingGroup.lxr.push({ dwlx: xsitem.dwlx, dwmc: xsitem.dwmc, lxr: xsitem.lxr, lxfs: xsitem.lxfs, zw: xsitem.zw, zz: xsitem.zz, bm: xsitem.bm });
            }
          } else {
            // 如果不存在该组，创建新的组并将子表字段放入数组中
            if (!this.isEmpty(xsitem.dwlx)) {

              groupedData.push({
                name: xsitem.name,
                xmwz: xsitem.xmwz,
                ystzze: xsitem.ystzze,
                yjqyje: xsitem.yjqyje,
                htlx: xsitem.htlx,
                cpx: xsitem.cpx,
                zjdwqk: xsitem.zjdwqk,
                xmxz: xsitem.xmxz,
                xmsshy: xsitem.xmsshy,
                sbly: xsitem.sbly,
                yjkjsj: xsitem.yjkjsj,
                xmxq: xsitem.xmxq,
                sxclsb: xsitem.sxclsb,
                xmjz: xsitem.xmjz,
                xmszd: xsitem.xmszd,
                tzxz: xsitem.tzxz,
                lylx: xsitem.lylx,
                ssdjs: xsitem.ssdjs,
                sssf: xsitem.sssf,
                // yjjzsj: xsitem.yjjzsj,
                // fbsj: this.convertExcelDate(xsitem.fbsj),
                jzjd: xsitem.jzjd,
                ztsjjd: xsitem.ztsjjd,
                jtxqqk: xsitem.jtxqqk,
                jsdj: xsitem.jsdj,
                xmbhid: xsitem.xmbhid,
                ztsgjd: xsitem.ztsgjd,
                yzdwmc: xsitem.yzdwmc,
                xsly: xsitem.xsly,
                lxr: [{ dwlx: xsitem.dwlx, dwmc: xsitem.dwmc, lxr: xsitem.lxr, lxfs: xsitem.lxfs, zw: xsitem.zw, zz: xsitem.zz, bm: xsitem.bm }],
              });
            } else {
              groupedData.push({
                name: xsitem.name,
                xmwz: xsitem.xmwz,
                ystzze: xsitem.ystzze,
                yjqyje: xsitem.yjqyje,
                htlx: xsitem.htlx,
                cpx: xsitem.cpx,
                zjdwqk: xsitem.zjdwqk,
                xmxz: xsitem.xmxz,
                xmsshy: xsitem.xmsshy,
                sbly: xsitem.sbly,
                yjkjsj: xsitem.yjkjsj,
                xmxq: xsitem.xmxq,
                sxclsb: xsitem.sxclsb,
                xmjz: xsitem.xmjz,
                xmszd: xsitem.xmszd,
                tzxz: xsitem.tzxz,
                lylx: xsitem.lylx,
                ssdjs: xsitem.ssdjs,
                sssf: xsitem.sssf,
                // yjjzsj: xsitem.yjjzsj,
                // fbsj: this.convertExcelDate(xsitem.fbsj),
                jzjd: xsitem.jzjd,
                ztsjjd: xsitem.ztsjjd,
                jtxqqk: xsitem.jtxqqk,
                jsdj: xsitem.jsdj,
                xmbhid: xsitem.xmbhid,
                ztsgjd: xsitem.ztsgjd,
                yzdwmc: xsitem.yzdwmc,
                xsly: xsitem.xsly,
                lxr: [],
              });
            }
          }
        }
        console.log(groupedData);

        let lcbrkSap = {
          className: 'Xsxx',
          methodName: 'daoru',
          params: [
            {
              argType: 'java.lang.String',
              argValue: JSON.stringify(groupedData)
            }
          ],
        }
        this.getAxios(
          window.$CCDK.CCConfig.getSvc()['ccex-apitsf'] + '/api/openCall/common',
          lcbrkSap,
          (res) => {
            if (res.data.code == 200) {
              this.successMsg("上传成功！");
            } else {
              if (res.data.code == 500) {
                this.errorMsg("线索:" + res.data.name + " 存在问题,请删除该批线索后重新上传");
              } else if (res.data.code == 501) {
                this.errorMsg("线索:" + res.data.name + "的相关方存在问题,请删除该批线索后重新上传");
              }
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
        // const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        // if (!emailRegex.test(xsObj.email)) {
        //   return false;
        // }
        const yjkjsjRegex = /^\d{4}年$/;
        const ystzzeRegex = /^\d+(\.\d+)?$/;
        const yjqyjeRegex = /^\d+(\.\d+)?$/;
        // const fbsjRegex = /^\d{4}\/\d{2}\/\d{2}$/;
        // const yjjzsjRegex = /^\d{4}年$/;
        const dwlxRegex = /^(业主单位|设计院|施工方|其他)$/;
        if (this.isEmpty(xsObj.name)) {
          this.errorMsg("项目标题不能为空");
          return false;
        } else if (!yjkjsjRegex.test(xsObj.yjkjsj)) {
          this.errorMsg("存在预计开建时间格式错误的数据，请确保格式为:'yyyy年'");
          return false;
        } else if (!ystzzeRegex.test(xsObj.ystzze)) {
          this.errorMsg("存在预算投资总额格式错误的数据，请确保格式为数字，单位为万元");
          return false;
        }
        else if (!this.isEmpty(xsObj.yjqyje) && !yjqyjeRegex.test(xsObj.yjqyje)) {
          this.errorMsg("存在预计签约金额格式错误的数据，请确保格式为数字，单位为万元");
          return false;
        }
        // else if (!fbsjRegex.test(this.convertExcelDate(xsObj.fbsj))) {
        //   this.errorMsg("存在发布时间格式错误的数据:" + this.convertExcelDate(xsObj.fbsj) + "，请确保格式为:'yyyy/mm/dd'");
        //   return false;
        // } else if (!yjjzsjRegex.test(xsObj.yjjzsj)) {
        //   this.errorMsg("存在预计截止时间格式错误的数据，请确保格式为:'yyyy年'");
        //   return false;
        // } 
        else if (!dwlxRegex.test(xsObj.dwlx) && !this.isEmpty(xsObj.dwlx)) {
          this.errorMsg("存在单位类型格式错误的数据，请确保格式为'业主单位/设计院/施工方/其他'")
          return false;
        } else if (xsObj.name.length > 254) {
          this.errorMsg("项目标题长度不能超过254个字符,超长标题：" + xsObj.name);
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