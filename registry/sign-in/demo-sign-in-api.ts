import type { SignInApi } from "./sign-in"

/** Sample sign-in that accepts 123456. For trying the screen only: replace it with calls to your server. */
export function createDemoSignInApi({ delay = 700, fail }: { delay?: number; fail?: "offline" | "wait" } = {}): SignInApi {
  const pause = () => new Promise((done) => setTimeout(done, delay))
  return {
    async sendCode() {
      await pause()
      if (fail === "offline") throw new Error("You seem to be offline. Check your connection and try again.")
      if (fail === "wait") throw new Error("We just sent you a code. Wait a minute before asking again.")
    },
    async verifyCode(_email, code) {
      await pause()
      if (code !== "123456") throw new Error("That code is wrong or too old. Check the latest email.")
    },
  }
}
