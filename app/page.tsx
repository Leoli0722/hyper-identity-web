"use client"

import { useMemo, useState } from "react"

type ScanRow = {
  template: string
  lhs: number
  rhs: number
  verified: boolean
  closedForm: string
}

function factorial(n: number) {
  if (!Number.isInteger(n) || n < 0) return NaN
  let r = 1
  for (let i = 2; i <= n; i++) r *= i
  return r
}

function combination(n: number, k: number) {
  if (!Number.isInteger(n) || !Number.isInteger(k)) return NaN
  if (k < 0 || k > n) return 0
  return factorial(n) / (factorial(k) * factorial(n - k))
}

function rising(a: number, k: number) {
  let r = 1
  for (let i = 0; i < k; i++) r *= a + i
  return r
}

function formatNum(x: number) {
  if (!Number.isFinite(x)) return "NaN"
  return String(Math.round(x * 1e12) / 1e12)
}

function downloadText(filename: string, content: string) {
  const blob = new Blob([content], { type: "text/plain;charset=utf-8" })
  const url = URL.createObjectURL(blob)
  const a = document.createElement("a")
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  a.remove()
  URL.revokeObjectURL(url)
}

export default function HyperIdentityWebApp() {
  const [template, setTemplate] = useState("linear")
  const [alpha, setAlpha] = useState(2)
  const [beta, setBeta] = useState(3)
  const [n, setN] = useState(4)
  const [r, setR] = useState(2)
  const [A, setA] = useState(2)
  const [B, setB] = useState(5)

  const [result, setResult] = useState("")
  const [scanRows, setScanRows] = useState<ScanRow[]>([])

  const title = useMemo(() => {
    if (template === "linear") return "线性分母型"
    if (template === "product") return "连乘分母型"
    return "升阶乘比型"
  }, [template])

  function computeLinear() {
    let lhs = 0
    for (let k = 0; k <= n; k++) {
      const denom = alpha * n + beta * k
      const term = Math.pow(-1, k) * combination(n, k) / denom
      lhs += term
    }

    let prod = 1
    for (let j = 0; j <= n; j++) {
      prod *= alpha * n + beta * j
    }

    const rhs = Math.pow(beta, n) * factorial(n) / prod

    setResult(`模板：线性分母型
T_k = (-1)^k C(n,k)/(αn+βk)

当前参数：
α = ${alpha}, β = ${beta}, n = ${n}

相邻项比：
T(k+1)/T(k)
= -((n-k)(${alpha}n+${beta}k))/((k+1)(${alpha}n+${beta}k+${beta}))

超几何形式：
sum T_k = T0 * 2F1((${alpha}n)/${beta}, -n; 1+(${alpha}n)/${beta}; 1)

闭式：
β^n n! / ∏_{j=0}^{n}(αn+βj)

即：
${beta}^${n} * ${n}! / ∏(${alpha}*${n}+${beta}j)

数值验证：
LHS = ${formatNum(lhs)}
RHS = ${formatNum(rhs)}

结论：
${Math.abs(lhs - rhs) < 1e-10 ? "验证通过" : "验证未通过"}`)
  }

  function computeProduct() {
    let lhs = 0
    for (let k = 0; k <= n; k++) {
      let denom = 1
      for (let j = 0; j <= r; j++) {
        denom *= alpha * n + k + j
      }
      const term = Math.pow(-1, k) * combination(n, k) / denom
      lhs += term
    }

    let rhs = NaN
    const pn = alpha * n
    if (pn >= 1 && Number.isInteger(pn)) {
      rhs =
        (factorial(pn - 1) / factorial(pn + r)) *
        (combination(n + r, n) / combination(pn + r + n, n))
    }

    setResult(`模板：连乘分母型
T_k = (-1)^k C(n,k) / [(αn+k)(αn+k+1)...(αn+k+r)]

当前参数：
α = ${alpha}, r = ${r}, n = ${n}

相邻项比：
T(k+1)/T(k)
= -((n-k)(αn+k))/((k+1)(αn+r+k+1))

超几何形式：
sum T_k = T0 * 2F1(αn, -n; 1+r+αn; 1)

闭式：
((αn-1)!/(αn+r)!) * C(n+r,n) / C(αn+r+n,n)

数值验证：
LHS = ${formatNum(lhs)}
RHS = ${formatNum(rhs)}

结论：
${Math.abs(lhs - rhs) < 1e-10 ? "验证通过" : "验证未通过"}`)
  }

  function computeRising() {
    let lhs = 0
    for (let k = 0; k <= n; k++) {
      const term =
        Math.pow(-1, k) *
        combination(n, k) *
        rising(A, k) /
        rising(B, k)
      lhs += term
    }

    const rhs = rising(B - A, n) / rising(B, n)

    setResult(`模板：升阶乘比型
T_k = (-1)^k C(n,k) (A)_k / (B)_k

当前参数：
A = ${A}, B = ${B}, n = ${n}

相邻项比：
T(k+1)/T(k)
= -((n-k)(k+${A}))/((k+1)(k+${B}))

超几何形式：
sum T_k = T0 * 2F1(${A}, -n; ${B}; 1)

Jacobi/Vandermonde 闭式：
((B-A)_n)/(B_n)

数值验证：
LHS = ${formatNum(lhs)}
RHS = ${formatNum(rhs)}

结论：
${Math.abs(lhs - rhs) < 1e-10 ? "验证通过" : "验证未通过"}`)
  }

  function compute() {
    if (template === "linear") computeLinear()
    else if (template === "product") computeProduct()
    else computeRising()
  }

  function scanLinear() {
    const rows: ScanRow[] = []

    for (let a = 1; a <= 4; a++) {
      for (let b = 1; b <= 4; b++) {
        const nn = n
        let lhs = 0

        for (let k = 0; k <= nn; k++) {
          const denom = a * nn + b * k
          const term = Math.pow(-1, k) * combination(nn, k) / denom
          lhs += term
        }

        let prod = 1
        for (let j = 0; j <= nn; j++) {
          prod *= a * nn + b * j
        }

        const rhs = Math.pow(b, nn) * factorial(nn) / prod

        rows.push({
          template: `(-1)^k C(n,k)/(${a}n+${b}k)`,
          lhs,
          rhs,
          verified: Math.abs(lhs - rhs) < 1e-10,
          closedForm: `${b}^n n! / ∏(${a}n+${b}j)`,
        })
      }
    }

    setScanRows(rows)
  }

  function exportReport() {
    const text = `超几何组合恒等式报告

当前模板：${title}
参数：
alpha = ${alpha}
beta = ${beta}
n = ${n}
r = ${r}
A = ${A}
B = ${B}

分析结果：
${result || "尚未生成"}

扫描结果：
${scanRows
        .map(
          (row, idx) => `${idx + 1}. ${row.template}
   closedForm: ${row.closedForm}
   LHS=${formatNum(row.lhs)}, RHS=${formatNum(row.rhs)}
   verified=${row.verified ? "yes" : "no"}`,
        )
        .join("\n\n")}`

    downloadText("hyper_identity_report.txt", text)
  }

  return (
    <main className="page-shell">
      <div className="hero">
        <div>
          <div className="badge">Hypergeometric Identity Lab</div>
          <h1>超几何组合恒等式生成器</h1>
          <p>
            基于构造项、计算相邻项比、识别超几何级数与数值验证的思路，快速探索组合恒等式模板。
          </p>
        </div>
      </div>

      <div className="grid-layout">
        <section className="card sidebar-card">
          <h2>参数区</h2>

          <div className="field">
            <label>模板</label>
            <select value={template} onChange={(e) => setTemplate(e.target.value)}>
              <option value="linear">线性分母型</option>
              <option value="product">连乘分母型</option>
              <option value="rising">升阶乘比型</option>
            </select>
          </div>

          {template === "linear" && (
            <>
              <div className="field">
                <label>α</label>
                <input type="number" value={alpha} onChange={(e) => setAlpha(Number(e.target.value))} />
              </div>
              <div className="field">
                <label>β</label>
                <input type="number" value={beta} onChange={(e) => setBeta(Number(e.target.value))} />
              </div>
            </>
          )}

          {template === "product" && (
            <>
              <div className="field">
                <label>α</label>
                <input type="number" value={alpha} onChange={(e) => setAlpha(Number(e.target.value))} />
              </div>
              <div className="field">
                <label>r</label>
                <input type="number" value={r} onChange={(e) => setR(Number(e.target.value))} />
              </div>
            </>
          )}

          {template === "rising" && (
            <>
              <div className="field">
                <label>A</label>
                <input type="number" value={A} onChange={(e) => setA(Number(e.target.value))} />
              </div>
              <div className="field">
                <label>B</label>
                <input type="number" value={B} onChange={(e) => setB(Number(e.target.value))} />
              </div>
            </>
          )}

          <div className="field">
            <label>n</label>
            <input type="number" value={n} onChange={(e) => setN(Number(e.target.value))} />
          </div>

          <div className="button-stack">
            <button onClick={compute}>分析当前模板</button>
            <button onClick={scanLinear} className="secondary-btn">批量扫描线性模板</button>
            <button onClick={exportReport} className="ghost-btn">导出报告</button>
          </div>
        </section>

        <section className="content-column">
          <div className="card">
            <h2>分析结果</h2>
            <pre className="result-box">{result || "先点击“分析当前模板”"}</pre>
          </div>

          <div className="card">
            <h2>批量扫描结果</h2>
            {scanRows.length === 0 ? (
              <p className="empty-text">先点击“批量扫描线性模板”</p>
            ) : (
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>模板</th>
                      <th>闭式</th>
                      <th>LHS</th>
                      <th>RHS</th>
                      <th>验证</th>
                    </tr>
                  </thead>
                  <tbody>
                    {scanRows.map((row, idx) => (
                      <tr key={idx}>
                        <td>{row.template}</td>
                        <td>{row.closedForm}</td>
                        <td>{formatNum(row.lhs)}</td>
                        <td>{formatNum(row.rhs)}</td>
                        <td>{row.verified ? "通过" : "未通过"}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </section>
      </div>
    </main>
  )
}
