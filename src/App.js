import React, { useState, useEffect, useCallback } from "react";
import {
  Leaf,
  Users,
  ChevronRight,
  Calendar,
  Award,
  FileText,
  Activity,
  Save,
  Settings,
  X,
  Plus,
  Trash2,
  Printer,
  CheckCircle,
  Image as ImageIcon,
} from "lucide-react";

// ==========================================
// 1. 核心初始数据架构
// ==========================================
const DEFAULT_DATA = {
  projectNumber: "202410537001",
  title: "张家界红岩岭农文旅融合发展研究",
  subtitle: "——基于乡村振兴战略的视角",
  period: "2024.05 - 2025.05",
  instructorName: "导师姓名",
  instructorTitle: "教授 / 博士生导师",
  instructorDesc:
    "长期从事农业经济管理、乡村振兴与文旅产业融合等领域的实证研究...",
  budget: [
    {
      id: "b1",
      name: "业务费 (差旅/版面等)",
      amount: 6100,
      color: "bg-orange-500",
    },
    {
      id: "b2",
      name: "材料费 (问卷/展板等)",
      amount: 900,
      color: "bg-amber-400",
    },
    {
      id: "b3",
      name: "设备费 (录音笔等)",
      amount: 200,
      color: "bg-yellow-300",
    },
  ],
  methodology: [
    {
      id: "m1",
      stage: "第1阶段：前期准备",
      title: "构建四维分析框架",
      content:
        "查阅政策文献，重点梳理鲁家村等典型案例；构建分析框架。设计调研问卷与访谈提纲。",
      status: "done",
      imageUrl: "",
    },
    {
      id: "m2",
      stage: "第2阶段：实地调研",
      title: "获取一手详实数据",
      content:
        "赴红岩岭村开展实地调研。深度访谈不少于12人；发放问卷（游客100+，村民60+）。",
      status: "doing",
      imageUrl: "",
    },
  ],
  team: [
    {
      id: "t1",
      name: "负责人姓名",
      role: "项目统筹/实地访谈",
      major: "2022级 经济学",
      avatar: "",
    },
    {
      id: "t2",
      name: "成员姓名",
      role: "数据建模/SPSS分析",
      major: "2022级 统计学",
      avatar: "",
    },
  ],
};

// ==========================================
// 2. 全局弹窗系统 (Toast)
// ==========================================
const Toast = ({ message, isVisible }) => (
  <div
    className={`fixed top-20 left-1/2 transform -translate-x-1/2 z-[100] transition-all duration-300 ${
      isVisible
        ? "opacity-100 translate-y-0"
        : "opacity-0 -translate-y-4 pointer-events-none"
    }`}
  >
    <div className="bg-slate-900 text-white px-6 py-3 rounded-full shadow-2xl flex items-center gap-2 font-medium">
      <CheckCircle size={18} className="text-green-400" />
      {message}
    </div>
  </div>
);

export default function App() {
  // ==========================================
  // 3. 状态与副作用管理
  // ==========================================
  const [data, setData] = useState(() => {
    const saved = localStorage.getItem("dachuang_data_pro");
    return saved ? JSON.parse(saved) : DEFAULT_DATA;
  });

  const [isEditMode, setIsEditMode] = useState(false);
  const [activeTab, setActiveTab] = useState(0);
  const [scrolled, setScrolled] = useState(false);
  const [toastMsg, setToastMsg] = useState({ text: "", visible: false });

  // 自动保存
  useEffect(() => {
    localStorage.setItem("dachuang_data_pro", JSON.stringify(data));
  }, [data]);

  // 滚动监听
  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // 提示框触发器
  const showToast = useCallback((text) => {
    setToastMsg({ text, visible: true });
    setTimeout(() => setToastMsg({ text, visible: false }), 2500);
  }, []);

  // ==========================================
  // 4. 数据操作逻辑 (增删改核算)
  // ==========================================
  const updateData = (field, value) =>
    setData((prev) => ({ ...prev, [field]: value }));

  const handleArrayChange = (arrayName, id, field, value) => {
    setData((prev) => ({
      ...prev,
      [arrayName]: prev[arrayName].map((item) =>
        item.id === id ? { ...item, [field]: value } : item
      ),
    }));
  };

  const addItem = (arrayName, template) => {
    setData((prev) => ({
      ...prev,
      [arrayName]: [
        ...prev[arrayName],
        { ...template, id: Date.now().toString() },
      ],
    }));
    showToast("添加成功");
  };

  const removeItem = (arrayName, id) => {
    setData((prev) => ({
      ...prev,
      [arrayName]: prev[arrayName].filter((item) => item.id !== id),
    }));
    showToast("删除成功");
  };

  // 经费自动核算引擎
  const totalBudget = data.budget.reduce(
    (sum, item) => sum + (Number(item.amount) || 0),
    0
  );

  // ==========================================
  // 5. 核心 UI 组件
  // ==========================================
  const InlineInput = ({
    value,
    onChange,
    placeholder,
    className = "",
    multiline = false,
    type = "text",
  }) => {
    if (!isEditMode)
      return <span className={className}>{value || placeholder}</span>;
    return multiline ? (
      <textarea
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        rows={4}
        className={`w-full p-2 border-2 border-dashed border-orange-400 bg-orange-50 text-slate-900 rounded focus:ring-2 ring-orange-500 print:hidden ${className}`}
      />
    ) : (
      <input
        type={type}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        className={`w-full border-b-2 border-dashed border-orange-400 bg-orange-50 px-1 text-slate-900 focus:border-orange-600 print:hidden ${className}`}
      />
    );
  };

  const ImageRenderer = ({ url, alt }) => {
    if (!url)
      return (
        <div className="w-full h-full bg-slate-100 flex flex-col items-center justify-center text-slate-400 rounded-lg">
          <ImageIcon size={32} className="mb-2 opacity-50" />
          <span className="text-xs">暂无图片</span>
        </div>
      );
    return (
      <img
        src={url}
        alt={alt}
        className="w-full h-full object-cover rounded-lg shadow-sm"
      />
    );
  };

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-800 pb-20 print:bg-white print:pb-0">
      <Toast message={toastMsg.text} isVisible={toastMsg.visible} />

      {/* 悬浮控制面板 (打印时隐藏) */}
      <div className="fixed bottom-6 right-6 z-[100] flex flex-col gap-3 print:hidden">
        {isEditMode && (
          <button
            onClick={() => {
              if (window.confirm("确认清空所有数据？")) setData(DEFAULT_DATA);
            }}
            className="w-12 h-12 bg-red-500 text-white rounded-full flex items-center justify-center shadow-lg hover:bg-red-600 hover:scale-110 transition-all ml-auto"
            title="清空恢复"
          >
            <X size={20} />
          </button>
        )}
        {!isEditMode && (
          <button
            onClick={() => window.print()}
            className="w-12 h-12 bg-slate-800 text-white rounded-full flex items-center justify-center shadow-lg hover:bg-slate-700 hover:scale-110 transition-all ml-auto"
            title="导出为PDF"
          >
            <Printer size={20} />
          </button>
        )}
        <button
          onClick={() => {
            setIsEditMode(!isEditMode);
            if (isEditMode) showToast("更改已保存并生效");
          }}
          className={`px-6 py-4 rounded-full flex items-center gap-2 shadow-2xl font-bold transition-all hover:scale-105 ${
            isEditMode
              ? "bg-green-500 text-white border-4 border-green-200"
              : "bg-gradient-to-r from-orange-500 to-amber-500 text-white"
          }`}
        >
          {isEditMode ? <Save size={20} /> : <Settings size={20} />}
          {isEditMode ? "保存配置" : "开启数据编辑"}
        </button>
      </div>

      {/* 顶部导航 */}
      <nav
        className={`fixed top-0 w-full z-50 transition-all duration-300 print:hidden ${
          scrolled
            ? "bg-white/95 backdrop-blur-md shadow-sm py-3"
            : "bg-transparent py-5"
        }`}
      >
        <div className="max-w-6xl mx-auto px-6 flex justify-between items-center">
          <div className="flex items-center gap-2">
            <div className="bg-orange-500 p-2 rounded-xl text-white shadow-md">
              <Leaf size={20} />
            </div>
            <span className="font-bold text-lg">大创云展厅</span>
          </div>
          <div className="hidden md:flex space-x-2 bg-white/80 px-2 py-1 rounded-full border border-slate-200">
            {["首页", "路线", "预算", "团队"].map((item, idx) => (
              <button
                key={idx}
                onClick={() =>
                  document
                    .getElementById(
                      ["home", "methodology", "budget", "team"][idx]
                    )
                    ?.scrollIntoView({ behavior: "smooth" })
                }
                className="px-4 py-2 rounded-full text-sm font-medium hover:text-orange-600 hover:bg-orange-50"
              >
                {item}
              </button>
            ))}
          </div>
        </div>
      </nav>

      {/* Hero 首屏 */}
      <section
        id="home"
        className="pt-32 pb-20 px-4 text-center bg-white border-b border-slate-200 print:pt-10 print:border-none"
      >
        <div className="max-w-4xl mx-auto">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-slate-100 text-slate-700 text-sm font-medium mb-8">
            <Award size={16} className="text-orange-500" />
            立项编号：
            <InlineInput
              value={data.projectNumber}
              onChange={(e) => updateData("projectNumber", e.target.value)}
              placeholder="填入编号"
              className="w-32 font-bold"
            />
          </div>
          <h1 className="text-4xl md:text-5xl font-extrabold mb-4 text-slate-900 leading-tight">
            <InlineInput
              value={data.title}
              onChange={(e) => updateData("title", e.target.value)}
              placeholder="输入主标题"
            />
          </h1>
          <h2 className="text-2xl md:text-3xl font-bold text-orange-500 mb-8">
            <InlineInput
              value={data.subtitle}
              onChange={(e) => updateData("subtitle", e.target.value)}
              placeholder="输入副标题"
            />
          </h2>
          <div className="flex justify-center items-center gap-2 text-slate-500">
            <Calendar size={18} /> 研究周期:
            <InlineInput
              value={data.period}
              onChange={(e) => updateData("period", e.target.value)}
              className="w-40 font-mono"
            />
          </div>
        </div>
      </section>

      {/* 技术路线区块 (动态增删) */}
      <section id="methodology" className="py-20 bg-slate-50 print:py-10">
        <div className="max-w-5xl mx-auto px-6">
          <h2 className="text-3xl font-bold text-center mb-12">
            技术路线与进度
            <div className="w-12 h-1 bg-orange-500 mx-auto mt-4 rounded-full"></div>
          </h2>

          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 flex flex-col md:flex-row min-h-[400px]">
            {/* 左侧导航树 */}
            <div className="md:w-1/3 bg-slate-50 border-r border-slate-200 p-4 space-y-2">
              {data.methodology.map((item, idx) => (
                <div key={item.id} className="relative group flex items-center">
                  <button
                    onClick={() => setActiveTab(idx)}
                    className={`w-full text-left p-4 rounded-xl transition-all ${
                      activeTab === idx
                        ? "bg-white shadow-md border border-slate-200"
                        : "hover:bg-slate-100"
                    }`}
                  >
                    <div className="text-xs font-bold text-orange-500 mb-1">
                      <InlineInput
                        value={item.stage}
                        onChange={(e) =>
                          handleArrayChange(
                            "methodology",
                            item.id,
                            "stage",
                            e.target.value
                          )
                        }
                      />
                    </div>
                    <div className="font-medium truncate">
                      <InlineInput
                        value={item.title}
                        onChange={(e) =>
                          handleArrayChange(
                            "methodology",
                            item.id,
                            "title",
                            e.target.value
                          )
                        }
                      />
                    </div>
                  </button>
                  {isEditMode && (
                    <button
                      onClick={() => removeItem("methodology", item.id)}
                      className="absolute -right-2 p-2 bg-red-100 text-red-600 rounded-full opacity-0 group-hover:opacity-100 transition-opacity print:hidden shadow-sm"
                    >
                      <Trash2 size={14} />
                    </button>
                  )}
                </div>
              ))}
              {isEditMode && (
                <button
                  onClick={() =>
                    addItem("methodology", {
                      stage: "新阶段",
                      title: "点击编辑标题",
                      content: "编辑详细内容...",
                      status: "pending",
                      imageUrl: "",
                    })
                  }
                  className="w-full mt-4 p-3 border-2 border-dashed border-slate-300 rounded-xl text-slate-500 flex justify-center items-center gap-2 hover:border-orange-500 hover:text-orange-500 transition-colors"
                >
                  <Plus size={18} /> 新增研究阶段
                </button>
              )}
            </div>

            {/* 右侧详情面板 */}
            <div className="md:w-2/3 p-8">
              {data.methodology[activeTab] && (
                <div className="animate-in fade-in duration-500">
                  <div className="mb-6 flex items-center gap-2">
                    <Activity size={18} className="text-slate-400" />
                    {isEditMode ? (
                      <select
                        value={data.methodology[activeTab].status}
                        onChange={(e) =>
                          handleArrayChange(
                            "methodology",
                            data.methodology[activeTab].id,
                            "status",
                            e.target.value
                          )
                        }
                        className="bg-slate-100 p-1 rounded outline-none font-bold text-orange-600"
                      >
                        <option value="done">🟢 已完成</option>
                        <option value="doing">🔵 进行中</option>
                        <option value="pending">⚪ 待开展</option>
                      </select>
                    ) : (
                      <span className="px-3 py-1 bg-slate-100 rounded-full text-sm font-bold">
                        {data.methodology[activeTab].status === "done"
                          ? "🟢 已完成"
                          : data.methodology[activeTab].status === "doing"
                          ? "🔵 进行中"
                          : "⚪ 待开展"}
                      </span>
                    )}
                  </div>
                  <InlineInput
                    value={data.methodology[activeTab].content}
                    onChange={(e) =>
                      handleArrayChange(
                        "methodology",
                        data.methodology[activeTab].id,
                        "content",
                        e.target.value
                      )
                    }
                    multiline={true}
                    className="text-lg text-slate-600 mb-8 w-full"
                  />

                  <div className="pt-6 border-t border-slate-100">
                    <p className="text-sm text-slate-500 flex items-center gap-2 mb-4">
                      <FileText size={16} /> 阶段影像记录
                    </p>
                    {isEditMode && (
                      <input
                        type="text"
                        placeholder="粘贴网络图片URL链接 (如 http://...)"
                        value={data.methodology[activeTab].imageUrl}
                        onChange={(e) =>
                          handleArrayChange(
                            "methodology",
                            data.methodology[activeTab].id,
                            "imageUrl",
                            e.target.value
                          )
                        }
                        className="w-full p-2 mb-4 text-sm bg-slate-100 rounded outline-none border border-slate-200"
                      />
                    )}
                    <div className="h-48 w-full md:w-2/3 border border-slate-100 rounded-lg overflow-hidden bg-white p-1 shadow-sm">
                      <ImageRenderer
                        url={data.methodology[activeTab].imageUrl}
                        alt="阶段成果"
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* 经费预算 (自动核算引擎) */}
      <section
        id="budget"
        className="py-20 bg-white print:py-10 print:break-inside-avoid"
      >
        <div className="max-w-5xl mx-auto px-6">
          <h2 className="text-3xl font-bold text-center mb-12">
            经费预算明细
            <div className="w-12 h-1 bg-orange-500 mx-auto mt-4 rounded-full"></div>
          </h2>

          <div className="bg-slate-900 rounded-3xl p-8 text-white shadow-xl flex flex-col md:flex-row gap-10 items-center">
            {/* 左侧总金额 */}
            <div className="md:w-1/3 text-center md:border-r border-slate-700 pb-6 md:pb-0">
              <p className="text-slate-400 mb-2">核算总金额 (元)</p>
              <div className="text-6xl font-black text-transparent bg-clip-text bg-gradient-to-r from-orange-400 to-amber-200">
                ¥{totalBudget.toLocaleString()}
              </div>
            </div>

            {/* 右侧明细项 */}
            <div className="md:w-2/3 w-full space-y-4">
              {data.budget.map((item) => {
                const percent =
                  totalBudget === 0
                    ? 0
                    : Math.round((item.amount / totalBudget) * 100);
                return (
                  <div key={item.id} className="relative group">
                    <div className="flex justify-between text-sm mb-1">
                      <div className="flex items-center gap-2">
                        {isEditMode && (
                          <button
                            onClick={() => removeItem("budget", item.id)}
                            className="text-red-400 hover:text-red-300 print:hidden"
                          >
                            <Trash2 size={14} />
                          </button>
                        )}
                        <span
                          className={`w-3 h-3 rounded-full ${item.color}`}
                        ></span>
                        <InlineInput
                          value={item.name}
                          onChange={(e) =>
                            handleArrayChange(
                              "budget",
                              item.id,
                              "name",
                              e.target.value
                            )
                          }
                          className="bg-transparent text-white border-slate-600"
                        />
                      </div>
                      <div className="flex items-center gap-1 font-mono">
                        ¥{" "}
                        <InlineInput
                          type="number"
                          value={item.amount}
                          onChange={(e) =>
                            handleArrayChange(
                              "budget",
                              item.id,
                              "amount",
                              e.target.value
                            )
                          }
                          className="w-20 bg-transparent text-right text-white border-slate-600"
                        />
                        <span className="text-slate-500 ml-2 w-10 text-right">
                          {percent}%
                        </span>
                      </div>
                    </div>
                    <div className="h-2 w-full bg-slate-800 rounded-full overflow-hidden">
                      <div
                        className={`h-full ${item.color} transition-all duration-700`}
                        style={{ width: `${percent}%` }}
                      ></div>
                    </div>
                  </div>
                );
              })}
              {isEditMode && (
                <button
                  onClick={() =>
                    addItem("budget", {
                      name: "新增支出项",
                      amount: 0,
                      color: "bg-blue-400",
                    })
                  }
                  className="text-sm text-orange-400 flex items-center gap-1 mt-4 hover:text-orange-300"
                >
                  <Plus size={16} /> 增加预算条目
                </button>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* 团队模块 (卡片矩阵) */}
      <section
        id="team"
        className="py-20 bg-slate-50 print:py-10 print:break-inside-avoid"
      >
        <div className="max-w-5xl mx-auto px-6">
          <h2 className="text-3xl font-bold text-center mb-12">
            执行团队
            <div className="w-12 h-1 bg-orange-500 mx-auto mt-4 rounded-full"></div>
          </h2>

          {/* 导师卡片 */}
          <div className="max-w-2xl mx-auto bg-white border border-slate-200 p-8 rounded-2xl flex flex-col md:flex-row items-center gap-8 mb-10 shadow-sm">
            <div className="w-24 h-24 bg-orange-100 rounded-full flex items-center justify-center shrink-0 border-4 border-white shadow-md text-orange-500">
              <Users size={32} />
            </div>
            <div className="text-center md:text-left w-full">
              <h3 className="text-2xl font-bold mb-1">
                <InlineInput
                  value={data.instructorName}
                  onChange={(e) => updateData("instructorName", e.target.value)}
                  className="w-40"
                />
              </h3>
              <p className="text-orange-600 text-sm font-medium mb-3">
                <InlineInput
                  value={data.instructorTitle}
                  onChange={(e) =>
                    updateData("instructorTitle", e.target.value)
                  }
                  className="w-full"
                />
              </p>
              <InlineInput
                value={data.instructorDesc}
                onChange={(e) => updateData("instructorDesc", e.target.value)}
                multiline={true}
                className="text-slate-500 text-sm w-full"
              />
            </div>
          </div>

          {/* 成员网格 */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {data.team.map((member) => (
              <div
                key={member.id}
                className="relative group bg-white p-6 rounded-2xl shadow-sm border border-slate-200 text-center hover:shadow-md transition-shadow"
              >
                {isEditMode && (
                  <button
                    onClick={() => removeItem("team", member.id)}
                    className="absolute top-2 right-2 p-1.5 bg-red-50 text-red-500 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity z-10 print:hidden"
                  >
                    <Trash2 size={16} />
                  </button>
                )}
                <div className="w-20 h-20 mx-auto bg-slate-100 rounded-full mb-4 overflow-hidden border-2 border-slate-50 relative group/img">
                  <ImageRenderer url={member.avatar} alt={member.name} />
                  {isEditMode && (
                    <div className="absolute inset-0 bg-black/60 flex items-center justify-center opacity-0 group-hover/img:opacity-100 transition-opacity">
                      <input
                        type="text"
                        value={member.avatar}
                        onChange={(e) =>
                          handleArrayChange(
                            "team",
                            member.id,
                            "avatar",
                            e.target.value
                          )
                        }
                        className="w-full text-[10px] p-1 bg-white mx-1 text-center rounded outline-none"
                        placeholder="图片URL"
                      />
                    </div>
                  )}
                </div>
                <h4 className="text-lg font-bold mb-1">
                  <InlineInput
                    value={member.name}
                    onChange={(e) =>
                      handleArrayChange(
                        "team",
                        member.id,
                        "name",
                        e.target.value
                      )
                    }
                    className="text-center w-full font-bold"
                  />
                </h4>
                <p className="text-xs text-slate-400 mb-3">
                  <InlineInput
                    value={member.major}
                    onChange={(e) =>
                      handleArrayChange(
                        "team",
                        member.id,
                        "major",
                        e.target.value
                      )
                    }
                    className="text-center w-full"
                  />
                </p>
                <div className="text-xs font-medium text-orange-600 bg-orange-50 py-1.5 px-3 rounded-lg w-full truncate">
                  <InlineInput
                    value={member.role}
                    onChange={(e) =>
                      handleArrayChange(
                        "team",
                        member.id,
                        "role",
                        e.target.value
                      )
                    }
                    className="text-center w-full bg-transparent border-none p-0"
                  />
                </div>
              </div>
            ))}

            {/* 添加成员按钮 */}
            {isEditMode && (
              <button
                onClick={() =>
                  addItem("team", {
                    name: "新成员",
                    role: "设定分工",
                    major: "设定专业",
                    avatar: "",
                  })
                }
                className="border-2 border-dashed border-slate-300 rounded-2xl flex flex-col items-center justify-center text-slate-400 hover:text-orange-500 hover:border-orange-500 transition-colors min-h-[240px]"
              >
                <Plus size={32} className="mb-2" />
                <span className="font-medium">添加团队成员</span>
              </button>
            )}
          </div>
        </div>
      </section>

      <footer className="text-center py-6 text-sm text-slate-400 print:hidden">
        系统生成于 {new Date().toLocaleDateString()} · 本地缓存技术驱动
      </footer>
    </div>
  );
}
