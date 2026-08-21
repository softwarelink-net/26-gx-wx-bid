# 广西壮族自治区人工影响天气水资源保障工程-音视频调度及可视调度指挥显示支撑系统 (GXZC2026-G1-002561-GLZB)

> 部署域名 (Host): [https://26-gx-wx-bid.softwarelink.net/](https://26-gx-wx-bid.softwarelink.net/)  
> 项目仓库 (Repo): [https://github.com/softwarelink-net/26-gx-wx-bid](https://github.com/softwarelink-net/26-gx-wx-bid)

![控制台预览](docs/assets/dashboard-preview.png)

---

## 部署与运行说明

### 环境要求
- Node.js >= 18.0.0
- npm >= 9.0.0 或 pnpm >= 8.0.0
- Cloudflare Wrangler CLI >= 3.0.0

### 安装依赖
```bash
npm install
```

### 本地运行
```bash
# 启动前端本地开发服务器
npm run dev

# 启动本地 Cloudflare Worker 模拟环境
npx wrangler dev
```

### 演示账号一览
| 账号名称 | 登录账号 | 默认密码 | 角色权限 |
| :--- | :--- | :--- | :--- |
| 区级总指挥 | `admin` | `Admin@2026` | `ROLE_SUPER_ADMIN` (自治区人影办总管) |
| 市级调度员 | `dispatcher`| `Cmd@2026`   | `ROLE_COMMAND_OFFICER` (市县指挥调度员) |
| 前线作业员 | `operator` | `Site@2026`  | `ROLE_SITE_OPERATOR` (现场作业站长/炮手) |
| 局决策长官 | `leader` | `Leader@2026` | `ROLE_DECISION_MAKER` (决策研判领导) |

### 生产构建与部署到 Cloudflare
```bash
# 1. 前端生产构建打包
npm run build

# 2. 部署共享 Cloudflare Worker (allworld)
npm run deploy:worker

# 3. 同步前端静态构建产物至 R2 存储桶 (路径严格隔离，绝不影响其他共享站点)
npm run upload:r2
```

### 常用脚本一览
- `npm run dev`: 本地启动 Vite 开发服务
- `npm run build`: 前端生产构建并输出到 dist 目录
- `npm run lint`: 检查与修复 TypeScript / Vue 代码格式
- `npm run db:migrate`: 执行 Cloudflare D1 数据库结构迁移
- `npm run db:seed`: 注入广西人影音视频调度与作业指挥演示种子数据

### 目录结构
```text
26-gx-wx-bid/
├── docs/
│   └── assets/
│       └── dashboard-preview.png
├── src/
│   ├── assets/
│   ├── components/
│   │   ├── common/
│   │   │   └── GlobalStickyBanner.vue
│   │   └── layout/
│   ├── layouts/
│   │   ├── AuthLayout.vue
│   │   └── MainLayout.vue
│   ├── router/
│   │   └── index.ts
│   ├── stores/
│   ├── views/
│   │   ├── auth/
│   │   ├── dashboard/
│   │   ├── video-dispatch/
│   │   ├── radar-gis/
│   │   ├── operation-tasks/
│   │   └── system/
│   ├── App.vue
│   └── main.ts
├── worker/
│   ├── index.ts
│   ├── router.ts
│   └── handlers/
├── schema.sql
├── wrangler.toml
├── package.json
└── README.md
```

---

## 招标公告全文

### 1. 标题
广西国力招标有限公司关于广西壮族自治区人工影响天气水资源保障工程-音视频调度及可视调度指挥显示支撑系统（GXZC2026-G1-002561-GLZB）的公开招标公告

### 2. 项目发包方
广西壮族自治区人工影响天气办公室

### 3. 项目编号
GXZC2026-G1-002561-GLZB

### 4. 项目发布时间
2026-08-17 15:43

### 5. 关键词
广西人工影响天气办公室, 音视频调度系统, 可视化指挥中心, GXZC2026-G1-002561-GLZB, 水资源保障工程, 广西政府采购, 大屏显示支撑系统

### 6. 摘要
广西壮族自治区人工影响天气办公室公开招标音视频调度及可视调度指挥显示支撑系统，预算金额与最高限价为31,557,100.00元，投标保证金为310,000.00元，采购代理机构为广西国力招标有限公司。建设内容涵盖区级、市级、县级音视频调度服务系统及可视化指挥显示支撑，投标文件提交截止时间为2026年9月7日09:30。

### 7. 技术要点
- **区市县三级级联音视频调度与应急会商**：实现指挥大厅与前线高炮/火箭作业车低延迟多路音视频互联。
- **气象雷达拼图与空间 GIS 多层叠加研判**：支持云水资源潜力反演与射程扇区防相撞空域动态计算。
- **人影空域审批与高炮/火箭作业闭环控制**：从空域报批、参数下发到弹药消耗与增雨增雪效果评估全流程追溯。
- **信创国密脱敏与极简 Serverless 架构**：敏感地理坐标国密 SM4 动态脱敏，基于 Cloudflare Workers + D1 实现低成本零运维。

### 8. 技术创新性
- **全区人影水资源保障数字孪生调度中枢**：宏观呈现全区 14 州市作业站点战备状态、累计增水效益与防雹减灾空间分布。
- **共享 Worker 独立隔离架构**：严格保证独立 R2 桶与 D1 表前缀，确保单站点更新绝不干扰平台其他业务站点。

---

## 免责声明

1. **数据来源与合规性**：本系统展示的所有招标信息、项目背景及采购需求均来源于公开招投标平台（如中国招标投标公共服务平台、中国建设银行龙集采平台等）。系统仅用于技术方案演示、架构原型验证与演示搭建，不涉及任何商业非法抓取或数据篡改。
2. **技术实现路径**：本系统前端基于 Vue 3 + Tailwind CSS 构建，后端基于 Cloudflare Workers 极简无服务器架构，数据存储采用 Cloudflare D1 关系型数据库，完整符合分布式高可用与银企对接安全标准。
3. **保密承诺**：开发团队严格遵守保密义务，系统内示例数据均经过伪化脱敏处理（Anonymized），不包含真实患者医疗健康信息（PHI）或建行敏感金融交易数据。
4. **知识产权与巧合声明**：本系统中涉及的商标、机构名称（中国建设银行、川北医学院附属医院等）归各自合法持有人所有。演示代码与系统架构若与实际投产系统存在相似之处，纯属技术通用设计之巧合。
5. **免责条款**：本演示系统不具备实际金融扣款功能，不承担因非授权使用、不可抗力或第三方平台接口变更所导致的任何法律责任与经济损失。
