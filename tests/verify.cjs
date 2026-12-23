// Run with Node.js 18+ from this directory using node tests/verify.cjs. No network or credentials required.
const fs = require("node:fs");
const path = require("node:path");
const src = fs.readFileSync(path.join(__dirname, "..", "main.js"), "utf8");
const legacy = "function detectMode(text) {\n  const t = text.trim();\n  const lines = t.split(/[\\n,]+/).map((s) => s.trim()).filter(Boolean);\n\n  if (lines.length >= 2 && lines.every((l) => l.split(/\\s+/).length <= 3)) {\n    return \"compare\";\n  }\n\n  const words = t.split(/\\s+/).filter(Boolean);\n  const hasSentencePunct = /[.?!;:]/.test(t);\n\n  if (words.length === 1 && !hasSentencePunct) {\n    return \"word\";\n  }\n\n  const sentences = t.split(/[.?!]+/).filter((s) => s.trim().length > 0);\n  if (sentences.length <= 2 && words.length <= 60) {\n    return \"sentence\";\n  }\n\n  return \"passage\";\n}";
const samples = {
  "word": [
    "diminished",
    "curiosity",
    "well-being",
    "cooperate",
    "resilience",
    "don’t",
    "household",
    "reader’s",
    "self-evident",
    "U.S.",
    "Dr.",
    "environmentally",
    "co-operation",
    "run",
    "AI",
    "café"
  ],
  "phrase": [
    "take into account",
    "a matter of time",
    "set up",
    "in spite of",
    "climate change",
    "due to",
    "as a result of",
    "break down",
    "look forward to",
    "be aware of",
    "natural selection",
    "the rule of law",
    "out of the blue",
    "on the other hand",
    "in the long run",
    "a double-edged sword"
  ],
  "compare": [
    "affect, effect",
    "affect，effect",
    "affect / effect",
    "ensure\nassure\ninsure",
    "adapt vs. adopt",
    "lie、lay",
    "- rise\n- raise",
    "sensible; sensitive",
    "efficient vs effective",
    "advice, advise",
    "look after / take care of",
    "economic\teconomical",
    "in time, on time",
    "abandon | desert",
    "imply versus infer",
    "although, though, even though"
  ],
  "sentence": [
    "I think, therefore I am.",
    "Yes, I do.",
    "I came, I saw, I conquered.",
    "I think, therefore I am",
    "If it rains, stay home.",
    "She reads",
    "I love you",
    "How are you?",
    "It works!",
    "Time flies",
    "The sun rises",
    "Please sit down",
    "The evidence was strong, but the conclusion was premature.",
    "The cost was $3.50. It rose again.",
    "What happened？",
    "Knowledge is power."
  ],
  "passage": [
    "I came. I saw. I conquered.",
    "The street was silent. A lamp flickered. Nobody moved.",
    "Some tools save time. Others demand attention. Few do both.",
    "Why read? To listen. To remember.",
    "AI changes work. It changes schools. Does it change us?",
    "It was late! We ran. The train had gone.",
    "We arrived early. The doors opened. Everyone entered.",
    "A bell rang.\nWe looked up.\nNo one answered.",
    "Birds flew away。Rain came。We went home。",
    "The ticket cost $2.50. I paid. We left.",
    "The project was difficult. We wanted to quit. We kept going.",
    "One. Two. Three.",
    "We watched the river. It kept rising. The bridge slowly vanished.",
    "Technology changes quickly, yet habits often persist. Reading is no exception. Attention takes time.",
    "Dr. Lee arrived. We waited. Then the meeting began.",
    "Students who frequently switch between applications while reading a challenging academic article often find that they spend more time trying to recover the context of a paragraph than they actually spend interpreting the underlying argument, particularly when unfamiliar terminology forces them to return to a dictionary every few seconds and the original document is difficult to navigate on a small screen."
  ]
};
async function runSuite(src, data, legacy) {
  const tests=[], fail=[], calls=[], messages=[], modals=[], settings=[];
  function check(name, ok) {tests.push(name); if(!ok) fail.push(name);}
  let fake = {status:200,json:{choices:[{message:{content:"**释义**"}}]}};
  class El {
    constructor(tag, opts={}) {this.tag=tag; this.classList={add(){},remove(){}}; this.value=""; this.textContent=opts.text; this.style={};this.events={};this.nodes=[];}
    createEl(tag, opts) {const x = new El(tag,opts); this.nodes.push(x); return x;}
    empty(){this.nodes=[];}
    addEventListener(k,f){this.events[k]=f;}
    setAttribute(k,v){this[k]=v;}
    removeAttribute(k){delete this[k];}
    focus(){}
    click(){return this.events.click?.({});}
  }
  class MockModal {
    constructor(app){this.app=app; this.contentEl=new El("div");}
    open(){modals.push(this);this.onOpen();}
    close(){this.onClose();}
  }
  class Field {
    constructor(){this.inputEl={};}
    setName(v){this.name=v;return this;}
    setHeading(){return this;}
    setDesc(){return this;}
    addOption(){return this;}
    setValue(v){this.value=v;return this;}
    onChange(f){this.change=f;return this;}
    setPlaceholder(){return this;}
    addText(f){settings.push(this); f(this);return this;}
    addDropdown(f){f(this);return this;}
    addToggle(f){settings.push(this);f(this);return this;}
  }
  const obsidian={
    Plugin:class{ addCommand(c){this.commands[c.id]=c;} addSettingTab(t){this.tab=t;} },
    Modal:MockModal,PluginSettingTab:class{constructor(){this.containerEl=new El("section");}},Setting:Field,
    Notice:class{constructor(m){messages.push(m);}},
    requestUrl: async r=>{calls.push(JSON.parse(r.body));return fake;}
  };
  const mod={}; const urlShim=globalThis.URL||class {constructor(u){this.protocol=String(u).split(":")[0]+":";this.href=u;}};
  const readers = [];
  class MockReader {readAsDataURL(file){this.file=file;readers.push(this);}}
  const api=Function("require","module","URL","FileReader",src.slice(0,src.lastIndexOf("}"))+"\nreturn {detectMode,buildPrompt,extractTextFromImage,analyzeText,AnalyzeModal,ResultModal};}")(
    key=>{if(key!=="obsidian")throw Error("Unknown module");return obsidian;},mod,urlShim,MockReader);
  const plugin = new mod.exports();
  let value="I think, therefore I am.\nAnother line", pos=0, path="sample.md", writes=[];
  const editor={getSelection:()=>value.split("\n")[0],getValue:()=>value,getLine:n=>value.split("\n")[n],
    getCursor:()=>({line:pos,ch:1}),replaceRange:(s,p)=>{writes.push({s,p});}};
  plugin.app={workspace:{activeEditor:{editor},getActiveFile:()=>({path,extension:"md"})}};
  plugin.commands={}; plugin.loadData=async()=>({model:"deepseek-reasoner",components:{word:{example:false}}});
  await plugin.onload();
  const cfg=plugin.settings;
  check("三个命令",Object.keys(plugin.commands).length===3);
  check("旧推理模型迁移",cfg.model==="deepseek-flash" && cfg.thinking===true);
  check("沿用个性化设置",cfg.components.word.example===false&&cfg.components.word.lemma===true);
  plugin.tab.display();
  check("22 个内容开关与思考开关",settings.length===27);
  check("遮罩两个密钥框",settings.filter(f=>f.inputEl.type==="password").length===2);
  const quick=()=>plugin.commands["analyze-selection"].editorCallback(editor);
  await quick();check("无密钥拦截",calls.length===0);
  cfg.apiKey="fake-test";
  const actual=quick();pos=1;await quick();await actual;
  check("请求去重",calls.length===1);
  check("插在原选区末行后",writes.length===1&&writes[0].p.line===0&&writes[0].p.ch===editor.getLine(0).length&&writes[0].s.includes("释义"));
  check("推理模式参数",calls[0].thinking.type==="enabled"&&calls[0].temperature===undefined);
  pos=0;const switched=quick();path="another.md";await switched;
  check("换笔记不自动写",writes.length===1&&modals.at(-1) instanceof api.ResultModal);
  const pending=quick();value+=" changed";await pending;
  check("编辑中不自动写",writes.length===1&&modals.at(-1).markdown==="**释义**");
  check("词组提示词",api.buildPrompt("phrase",cfg.components).system.includes("whole phrase"));
  check("输出开关生效",!api.buildPrompt("word",cfg.components).system.includes("example_cn"));
  cfg.thinking=false;
  await api.analyzeText("affect，effect","compare",cfg);
  check("归一化对比词及非思考模式",calls.at(-1).messages[1].content==="affect\neffect"&&calls.at(-1).thinking.type==="disabled");
  plugin.commands["analyze-input"].editorCallback(editor);
  const dlg=modals.at(-1), nodes=dlg.contentEl.nodes;
  const area=nodes.find(x=>x.tag==="textarea"), sel=nodes.find(x=>x.tag==="select"), go=nodes.at(-1).nodes.at(-1);
  check("预填选区",area.value===editor.getSelection());
  area.value="   ";area.events.input();check("空输入禁用",go.disabled);
  area.value="Time flies";area.events.input();sel.value="sentence";sel.events.change();go.click();
  check("手动模式优先",calls.at(-1).messages[0].content.includes("1-2 English sentences"));
  for(let i=0;i<8;i++)await Promise.resolve();
  const n=writes.length;
  fake={status:401,text:"not-shown"};await quick();
  check("401 不写入且不泄漏响应体",writes.length===n&&messages.at(-1).includes("401")&&!messages.at(-1).includes("not-shown"));
  fake={status:200,json:{choices:[{finish_reason:"length",message:{content:"partial"}}]}};
  await quick();check("截断不写回",writes.length===n&&messages.at(-1).includes("截断"));
  fake={status:200,json:{choices:[{message:{content:"  NO_TEXT  "}}]}};
  cfg.visionApiUrl="https://example.invalid/chat/completions";cfg.visionApiKey="fake-vision";
  check("空截图识别",await api.extractTextFromImage("test","image/png",cfg)==="");
  fake={status:200,json:{choices:[{message:{content:"A phrase"}}]}};
  const count=calls.length;
  plugin.commands["analyze-screenshot"].editorCallback(editor);
  const image=modals.at(-1);
  await image.onSubmit("test","image/png");
  check("截图仅识别一次待校对",calls.length===count+1&&modals.at(-1) instanceof api.AnalyzeModal&&modals.at(-1).initial==="A phrase");
  const before=calls.length;modals.at(-1).close();image.close();check("取消校对不会发起文本请求",calls.length===before);
  const originalVision = cfg.visionApiUrl;
  cfg.visionApiUrl="http://example.invalid/chat/completions";
  let rejected=false;
  try {await api.extractTextFromImage("test","image/png",cfg);} catch (_) {rejected=true;}
  check("拒绝明文视觉请求",rejected && calls.length===before);
  cfg.visionApiUrl=originalVision;
  plugin.commands["analyze-screenshot"].editorCallback(editor);
  const modal=modals.at(-1);
  const file=modal.contentEl.nodes.find(el=>el.tag==="input");
  const buttons=modal.contentEl.nodes.at(-1).nodes;
  const choose=(size,type="image/png")=>{file.files=[{type,size}];file.events.change();};
  choose(9*1024*1024);choose(100,"image/svg+xml");
  check("读取之前阻止超限文件和不支持的图片",readers.length===0 && buttons.at(-1).disabled);
  choose(120);choose(121);
  const resolve=(idx,data)=>{readers[idx].result="data:image/png;base64,"+data;readers[idx].onload();};
  resolve(1,"new");resolve(0,"first");
  check("后选择的图片优先",modal.imageBase64==="new"&&!buttons[0].hidden&&!buttons.at(-1).disabled);
  buttons[0].click();
  check("重选清除图片",modal.imageBase64===null && buttons[0].hidden && buttons.at(-1).disabled);
  choose(122);modal.close();resolve(2,"late");
  check("关闭后忽略延迟图片",modal.imageBase64===null && calls.length===before);
  const pendingWrite=quick();plugin.onunload();await pendingWrite;
  check("卸载后不写入",writes.length===n);
  const old=Function(legacy+"\nreturn detectMode;")();
  const rows=Object.entries(data).flatMap(([y,xs])=>xs.map(x=>[x,y,old(x),api.detectMode(x)]));
  return {tests:tests.length,fail,rows};
}
runSuite(src, samples, legacy).then(({tests,fail,rows})=>{
  console.log("Mock checks:",tests-fail.length,"/",tests,fail);
  const common = rows.filter(x=>x[1]!=="phrase");
  const phrase = rows.filter(x=>x[1]==="phrase");
  const count=(arr,i)=>arr.filter(x=>x[1]===x[i]).length;
  console.log("Common cases (2.2 vs 2.3):", count(common,2),count(common,3),"of",common.length);
  console.log("New phrase cases:",count(phrase,3),"of",phrase.length);
  console.table(rows.filter(x=>x[1]!==x[3]).map(([input,expected,old,current])=>({input,expected,old,current})));
  if(fail.length || count(common,3)<62 || count(phrase,3)<16) process.exitCode=1;
}).catch(e=>{console.error(e);process.exitCode=1;});
