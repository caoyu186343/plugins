<script>
// 复用 hls_fkkptk.vue 的完整页面能力，仅在这里覆盖“比例=100%”校验：
// 当金额/比例出现小数时，按两位小数汇总并允许 0.01 的误差，避免 99.99/100.01 无法保存。
import BaseFkkptk from "../hls_fkkptk/hls_fkkptk.vue";

export default {
  name: "hls_fkkptkGly",
  extends: BaseFkkptk,
  data() {
    return {
      componentInfo: {
        component: "component-hls_fkkptkGly",
        compName: "付款开票条款(Gly)",
        compDesc: "付款开票条款（小数金额比例校验优化）",
      },
    };
  },
  methods: {
    roundTo(val, digits = 2) {
      const n = this.toNumber(val);
      const factor = Math.pow(10, digits);
      // 加一点 EPSILON，减少 1.005 之类边界误差
      return Math.round((n + Number.EPSILON) * factor) / factor;
    },
    // 将百分比按“两位小数”转换成 bps(1/100%) 整数，避免浮点累计误差
    toPercentBps(val) {
      return Math.round(this.roundTo(val, 2) * 100);
    },
    isPercentSumOk(sumBps) {
      // 100% = 10000 bps；允许 1 bps(0.01%) 的误差
      return Math.abs(sumBps - 10000) <= 1;
    },
    validate() {
      const headers = this.fkkptk.headers;
      const list = this.fkkptk.list;
      const fq = {};

      for (const item of list) {
        for (const f of this.fkkptk.orders) {
          const header = headers[f];
          if (header.required) {
            const val = item[f];
            if (val === null || val === undefined || val === "") {
              return header.label + "必填";
            }
          }
        }
        if (!fq[item.fq]) {
          fq[item.fq] = { name: item.fqmc, data: [] };
        }
        fq[item.fq].data.push({ ...item });
      }

      for (const id in fq) {
        const obj = fq[id];
        let fkblBpsSum = 0;
        let kpblBpsSum = 0;

        for (const data of obj.data) {
          fkblBpsSum += this.toPercentBps(data.fkbl || 0);
          kpblBpsSum += this.toPercentBps(data.kpbl || 0);
        }

        if (!this.isPercentSumOk(fkblBpsSum)) {
          const show = (fkblBpsSum / 100).toFixed(2);
          return `同一分期【${obj.name}】付款比例之和必须为100%（当前 ${show}%）`;
        }
        if (!this.isPercentSumOk(kpblBpsSum)) {
          const show = (kpblBpsSum / 100).toFixed(2);
          return `同一分期【${obj.name}】开票比例之和必须为100%（当前 ${show}%）`;
        }
      }

      return "";
    },
    mountedInit() {
      // 覆盖 Base 的日志，方便排查当前使用的页面
      // eslint-disable-next-line no-console
      console.warn("当前组件：hls_fkkptkGly.vue");
    },
  },
};
</script>