import pkg from "crypto-js";

const { AES, enc } = pkg;

const CRYPTO_JS_KEY = process.env.NEXT_PUBLIC_CRYPTO_JS_KEY || "";

class CryptoJsHelper {
  encrypt(value: string) {
    return AES.encrypt(value, CRYPTO_JS_KEY).toString();
  }

  decrypt(cipherText: string) {
    const bytes = AES.decrypt(cipherText, CRYPTO_JS_KEY);

    return bytes.toString(enc.Utf8);
  }
}

export default CryptoJsHelper;
