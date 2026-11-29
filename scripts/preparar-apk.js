const { spawnSync } = require("node:child_process")
const { createHash } = require("node:crypto")
const fs = require("node:fs")
const path = require("node:path")

const raiz = path.resolve(__dirname, "..")
const android = path.join(raiz, "android")
const publico = path.join(raiz, "public")
const apkFinal = path.join(publico, "LaDaVendinha.apk")
const checksumFinal = `${apkFinal}.sha256`
const apenasChecksum = process.argv.includes("--checksum-only")

function configurarJava() {
  if (process.env.JAVA_HOME) return

  const candidatos = process.platform === "win32"
    ? [
        "C:/Program Files/Android/Android Studio/jbr",
        "C:/Program Files/Android/Android Studio1/jbr",
        "C:/Program Files/Java/jdk-21",
        "C:/Program Files/Java/jdk-17",
      ]
    : ["/Applications/Android Studio.app/Contents/br/Contents/Home", "/usr/lib/jvm/default-java"]

  const encontrado = candidatos.find((candidato) =>
    fs.existsSync(path.join(candidato, "bin", process.platform === "win32" ? "java.exe" : "java"))
  )
  if (encontrado) process.env.JAVA_HOME = encontrado
}

function executar(comando, args, cwd, shell = false) {
  const resultado = spawnSync(comando, args, {
    cwd,
    stdio: "inherit",
    shell,
  })

  if (resultado.error) throw resultado.error
  if (resultado.status !== 0) {
    throw new Error(`Comando falhou com código ${resultado.status ?? "desconhecido"}: ${comando}`)
  }
}

function gerarChecksum() {
  const conteudo = fs.readFileSync(apkFinal)
  const hash = createHash("sha256").update(conteudo).digest("hex")
  fs.writeFileSync(checksumFinal, `${hash}  LaDaVendinha.apk\n`, "utf8")
  console.log(`SHA-256: ${hash}`)
  console.log(`APK: ${apkFinal}`)
  console.log(`Tamanho: ${(conteudo.length / 1024 / 1024).toFixed(1)} MB`)
}

if (!apenasChecksum) {
  configurarJava()
  const windows = process.platform === "win32"
  executar(windows ? "npx.cmd" : "npx", ["cap", "sync", "android"], raiz, windows)

  const configuradaAssinatura = fs.existsSync(path.join(android, "keystore.properties"))
  const permitirDebug = process.env.ALLOW_DEBUG_APK === "true"

  if (!configuradaAssinatura && !permitirDebug) {
    throw new Error("Assinatura release não configurada. Crie android/keystore.properties ou defina ALLOW_DEBUG_APK=true apenas para testes locais.")
  }

  const tarefa = configuradaAssinatura ? "assembleRelease" : "assembleDebug"
  const gradlew = windows ? "gradlew.bat" : "./gradlew"
  executar(gradlew, [tarefa], android, windows)

  if (!configuradaAssinatura) {
    console.warn("ATENÇÃO: gerando APK de depuração. Não o distribua como versão de produção.")
  }

  const variante = configuradaAssinatura ? "release" : "debug"
  const apkGerado = path.join(android, "app", "build", "outputs", "apk", variante, `app-${variante}.apk`)
  if (!fs.existsSync(apkGerado)) {
    throw new Error(`APK gerado não encontrado: ${apkGerado}`)
  }

  fs.mkdirSync(publico, { recursive: true })
  fs.copyFileSync(apkGerado, apkFinal)
}

if (!fs.existsSync(apkFinal)) {
  throw new Error(`APK não encontrado: ${apkFinal}`)
}

gerarChecksum()
