# Como gerar o APK do Lá da Vendinha

O projeto usa Capacitor para abrir o site publicado em `https://ladavendinha-tcc.vercel.app` dentro de um WebView. O app precisa de internet e acompanha as atualizações do site sem precisar ser recompilado.

## Pré-requisitos

- Android Studio com Android SDK instalado.
- Java compatível com o Gradle. O script `scripts/preparar-apk.js` detecta automaticamente o JBR do Android Studio no Windows quando `JAVA_HOME` não está definido.
- Dependências do projeto instaladas com `npm install`.

## Gerar o APK pela linha de comando

Na raiz do projeto:

```bash
npm run apk:build
```

O script executa `npx cap sync android`, compila o APK, copia o artefato para `public/LaDaVendinha.apk` e gera `public/LaDaVendinha.apk.sha256`.

Para regenerar apenas o checksum:

```bash
npm run apk:checksum
```

A versão atual está definida em `android/app/build.gradle` como `versionCode 2` e `versionName "1.1"`.

## Assinatura release

Para distribuir uma versão de produção, crie um keystore release e um arquivo `android/keystore.properties` com este formato:

```properties
storeFile=../upload-keystore.jks
storePassword=SENHA_DO_KEYSTORE
keyAlias=ladavendinha
keyPassword=SENHA_DA_CHAVE
```

O caminho do `storeFile` é resolvido a partir da pasta `android`. Guarde o keystore e as senhas em local seguro e não os commite. Com esse arquivo presente, `npm run apk:build` executa `assembleRelease` e assina o APK automaticamente.

Sem o keystore, o script bloqueia a compilação por padrão. Para testes locais explícitos, é possível permitir temporariamente o APK de depuração:

```bash
ALLOW_DEBUG_APK=true npm run apk:build
```

O APK de depuração não deve ser distribuído como versão de produção.

## Gerar pelo Android Studio

1. Abra a pasta `android` no Android Studio.
2. Aguarde a sincronização do Gradle.
3. Use **Build > Build Bundle(s) / APK(s) > Build APK(s)**.
4. O artefato de depuração fica em `android/app/build/outputs/apk/debug/app-debug.apk`.
5. Para release, selecione a variante `release` e configure a assinatura.

## Instalar e testar

1. Copie o APK para o celular.
2. Toque no arquivo e autorize a instalação de apps desconhecidos somente se a fonte for confiável.
3. Conecte o celular por USB com depuração USB ativada para usar o botão **Run** do Android Studio.

## Observações

- O login com Google pode ser bloqueado pelo WebView. No app, prefira e-mail e senha.
- A localização solicita autorização do Android na primeira utilização.
- Sem internet, o WebView não consegue carregar a plataforma.
- O APK atualmente em `public/` foi gerado em modo de depuração para demonstração. Antes de distribuição pública, gere e assine uma versão release.
