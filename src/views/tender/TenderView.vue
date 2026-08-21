<script setup lang="ts">
const keywords = [
  '广西人工影响天气办公室',
  '音视频调度系统',
  '可视化指挥中心',
  'GXZC2026-G1-002561-GLZB',
  '水资源保障工程',
  '广西政府采购',
  '大屏显示支撑系统',
]

const techPoints = [
  '区市县三级级联音视频调度与应急会商：实现指挥大厅与前线高炮/火箭作业车低延迟多路音视频互联。',
  '气象雷达拼图与空间 GIS 多层叠加研判：支持云水资源潜力反演与射程扇区防相撞空域动态计算。',
  '人影空域审批与高炮/火箭作业闭环控制：从空域报批、参数下发到弹药消耗与增雨增雪效果评估全流程追溯。',
  '信创国密脱敏与极简 Serverless 架构：敏感地理坐标国密 SM4 动态脱敏，基于 Cloudflare Workers + D1 实现低成本零运维。',
]
</script>

<template>
  <article class="wx-panel overflow-hidden">
    <div class="border-b border-sky-500/20 bg-gradient-to-r from-sky-900/60 to-teal-900/40 px-6 py-5">
      <p class="text-xs uppercase tracking-widest text-cyan-300">公开招标公告 · 免密查阅</p>
      <h1 class="mt-2 text-xl font-bold leading-relaxed text-sky-50 md:text-2xl">
        广西国力招标有限公司关于广西壮族自治区人工影响天气水资源保障工程-音视频调度及可视调度指挥显示支撑系统（GXZC2026-G1-002561-GLZB）的公开招标公告
      </h1>
    </div>

    <div class="space-y-6 p-6 text-sm leading-7 text-slate-300">
      <section>
        <h2 class="mb-2 text-base font-semibold text-cyan-200">1. 标题</h2>
        <p>广西国力招标有限公司关于广西壮族自治区人工影响天气水资源保障工程-音视频调度及可视调度指挥显示支撑系统（GXZC2026-G1-002561-GLZB）的公开招标公告</p>
      </section>

      <section class="grid gap-4 md:grid-cols-2">
        <div>
          <h2 class="mb-1 text-base font-semibold text-cyan-200">2. 项目发包方</h2>
          <p>广西壮族自治区人工影响天气办公室</p>
        </div>
        <div>
          <h2 class="mb-1 text-base font-semibold text-cyan-200">3. 项目编号</h2>
          <p class="font-mono text-amber-200">GXZC2026-G1-002561-GLZB</p>
        </div>
        <div>
          <h2 class="mb-1 text-base font-semibold text-cyan-200">4. 项目发布时间</h2>
          <p>2026-08-17 15:43</p>
        </div>
        <div>
          <h2 class="mb-1 text-base font-semibold text-cyan-200">投标截止</h2>
          <p>2026年9月7日 09:30</p>
        </div>
      </section>

      <section>
        <h2 class="mb-2 text-base font-semibold text-cyan-200">5. 关键词</h2>
        <div class="flex flex-wrap gap-2">
          <span v-for="k in keywords" :key="k" class="wx-badge bg-sky-500/15 text-sky-200">{{ k }}</span>
        </div>
      </section>

      <section>
        <h2 class="mb-2 text-base font-semibold text-cyan-200">6. 摘要</h2>
        <p>
          广西壮族自治区人工影响天气办公室公开招标音视频调度及可视调度指挥显示支撑系统，预算金额与最高限价为
          <strong class="text-amber-300">31,557,100.00 元</strong>，投标保证金为
          <strong class="text-amber-300">310,000.00 元</strong>，采购代理机构为广西国力招标有限公司。建设内容涵盖区级、市级、县级音视频调度服务系统及可视化指挥显示支撑，投标文件提交截止时间为2026年9月7日09:30。
        </p>
      </section>

      <section>
        <h2 class="mb-2 text-base font-semibold text-cyan-200">7. 技术要点</h2>
        <ul class="list-disc space-y-2 pl-5">
          <li v-for="(t, i) in techPoints" :key="i">{{ t }}</li>
        </ul>
      </section>

      <section>
        <h2 class="mb-2 text-base font-semibold text-cyan-200">8. 技术创新性</h2>
        <ul class="list-disc space-y-2 pl-5">
          <li>
            <strong class="text-sky-100">全区人影水资源保障数字孪生调度中枢</strong>：宏观呈现全区 14 州市作业站点战备状态、累计增水效益与防雹减灾空间分布。
          </li>
          <li>
            <strong class="text-sky-100">共享 Worker 独立隔离架构</strong>：严格保证独立 R2 桶与 D1 表前缀，确保单站点更新绝不干扰平台其他业务站点。
          </li>
        </ul>
      </section>

      <section class="rounded-lg border border-teal-500/30 bg-teal-500/5 p-4">
        <h2 class="mb-2 text-base font-semibold text-teal-200">广西政府采购云平台投标指引</h2>
        <ol class="list-decimal space-y-1 pl-5 text-slate-300">
          <li>登录广西政府采购云平台，检索项目编号 GXZC2026-G1-002561-GLZB。</li>
          <li>下载招标文件，按区市县三级音视频调度与可视指挥显示技术规格编制投标文件。</li>
          <li>缴纳投标保证金 310,000.00 元，并于 2026-09-07 09:30 前完成电子投标提交。</li>
          <li>开标后按评标办法参与技术/商务评审，关注音视频级联、空域闭环与信创合规评分项。</li>
        </ol>
      </section>
    </div>
  </article>
</template>
