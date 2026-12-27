var __defProp = Object.defineProperty;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __esm = (fn, res, err) => function __init() {
  if (err) throw err[0];
  try {
    return fn && (res = (0, fn[__getOwnPropNames(fn)[0]])(fn = 0)), res;
  } catch (e) {
    throw err = [e], e;
  }
};
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};

// node_modules/@capacitor/core/dist/index.js
var ExceptionCode, CapacitorException, getPlatformId, createCapacitor, initCapacitorGlobal, Capacitor, registerPlugin, WebPlugin, encode, decode, CapacitorCookiesPluginWeb, CapacitorCookies, readBlobAsBase64, normalizeHttpHeaders, buildUrlParams, buildRequestInit, CapacitorHttpPluginWeb, CapacitorHttp;
var init_dist = __esm({
  "node_modules/@capacitor/core/dist/index.js"() {
    (function(ExceptionCode2) {
      ExceptionCode2["Unimplemented"] = "UNIMPLEMENTED";
      ExceptionCode2["Unavailable"] = "UNAVAILABLE";
    })(ExceptionCode || (ExceptionCode = {}));
    CapacitorException = class extends Error {
      constructor(message, code, data) {
        super(message);
        this.message = message;
        this.code = code;
        this.data = data;
      }
    };
    getPlatformId = (win) => {
      var _a, _b;
      if (win === null || win === void 0 ? void 0 : win.androidBridge) {
        return "android";
      } else if ((_b = (_a = win === null || win === void 0 ? void 0 : win.webkit) === null || _a === void 0 ? void 0 : _a.messageHandlers) === null || _b === void 0 ? void 0 : _b.bridge) {
        return "ios";
      } else {
        return "web";
      }
    };
    createCapacitor = (win) => {
      const capCustomPlatform = win.CapacitorCustomPlatform || null;
      const cap = win.Capacitor || {};
      const Plugins = cap.Plugins = cap.Plugins || {};
      const getPlatform = () => {
        return capCustomPlatform !== null ? capCustomPlatform.name : getPlatformId(win);
      };
      const isNativePlatform = () => getPlatform() !== "web";
      const isPluginAvailable = (pluginName) => {
        const plugin = registeredPlugins.get(pluginName);
        if (plugin === null || plugin === void 0 ? void 0 : plugin.platforms.has(getPlatform())) {
          return true;
        }
        if (getPluginHeader(pluginName)) {
          return true;
        }
        return false;
      };
      const getPluginHeader = (pluginName) => {
        var _a;
        return (_a = cap.PluginHeaders) === null || _a === void 0 ? void 0 : _a.find((h) => h.name === pluginName);
      };
      const handleError = (err) => win.console.error(err);
      const registeredPlugins = /* @__PURE__ */ new Map();
      const registerPlugin2 = (pluginName, jsImplementations = {}) => {
        const registeredPlugin = registeredPlugins.get(pluginName);
        if (registeredPlugin) {
          console.warn(`Capacitor plugin "${pluginName}" already registered. Cannot register plugins twice.`);
          return registeredPlugin.proxy;
        }
        const platform = getPlatform();
        const pluginHeader = getPluginHeader(pluginName);
        let jsImplementation;
        const loadPluginImplementation = async () => {
          if (!jsImplementation && platform in jsImplementations) {
            jsImplementation = typeof jsImplementations[platform] === "function" ? jsImplementation = await jsImplementations[platform]() : jsImplementation = jsImplementations[platform];
          } else if (capCustomPlatform !== null && !jsImplementation && "web" in jsImplementations) {
            jsImplementation = typeof jsImplementations["web"] === "function" ? jsImplementation = await jsImplementations["web"]() : jsImplementation = jsImplementations["web"];
          }
          return jsImplementation;
        };
        const createPluginMethod = (impl, prop) => {
          var _a, _b;
          if (pluginHeader) {
            const methodHeader = pluginHeader === null || pluginHeader === void 0 ? void 0 : pluginHeader.methods.find((m) => prop === m.name);
            if (methodHeader) {
              if (methodHeader.rtype === "promise") {
                return (options) => cap.nativePromise(pluginName, prop.toString(), options);
              } else {
                return (options, callback) => cap.nativeCallback(pluginName, prop.toString(), options, callback);
              }
            } else if (impl) {
              return (_a = impl[prop]) === null || _a === void 0 ? void 0 : _a.bind(impl);
            }
          } else if (impl) {
            return (_b = impl[prop]) === null || _b === void 0 ? void 0 : _b.bind(impl);
          } else {
            throw new CapacitorException(`"${pluginName}" plugin is not implemented on ${platform}`, ExceptionCode.Unimplemented);
          }
        };
        const createPluginMethodWrapper = (prop) => {
          let remove;
          const wrapper = (...args) => {
            const p = loadPluginImplementation().then((impl) => {
              const fn = createPluginMethod(impl, prop);
              if (fn) {
                const p2 = fn(...args);
                remove = p2 === null || p2 === void 0 ? void 0 : p2.remove;
                return p2;
              } else {
                throw new CapacitorException(`"${pluginName}.${prop}()" is not implemented on ${platform}`, ExceptionCode.Unimplemented);
              }
            });
            if (prop === "addListener") {
              p.remove = async () => remove();
            }
            return p;
          };
          wrapper.toString = () => `${prop.toString()}() { [capacitor code] }`;
          Object.defineProperty(wrapper, "name", {
            value: prop,
            writable: false,
            configurable: false
          });
          return wrapper;
        };
        const addListener = createPluginMethodWrapper("addListener");
        const removeListener = createPluginMethodWrapper("removeListener");
        const addListenerNative = (eventName, callback) => {
          const call = addListener({ eventName }, callback);
          const remove = async () => {
            const callbackId = await call;
            removeListener({
              eventName,
              callbackId
            }, callback);
          };
          const p = new Promise((resolve) => call.then(() => resolve({ remove })));
          p.remove = async () => {
            console.warn(`Using addListener() without 'await' is deprecated.`);
            await remove();
          };
          return p;
        };
        const proxy = new Proxy({}, {
          get(_, prop) {
            switch (prop) {
              // https://github.com/facebook/react/issues/20030
              case "$$typeof":
                return void 0;
              case "toJSON":
                return () => ({});
              case "addListener":
                return pluginHeader ? addListenerNative : addListener;
              case "removeListener":
                return removeListener;
              default:
                return createPluginMethodWrapper(prop);
            }
          }
        });
        Plugins[pluginName] = proxy;
        registeredPlugins.set(pluginName, {
          name: pluginName,
          proxy,
          platforms: /* @__PURE__ */ new Set([...Object.keys(jsImplementations), ...pluginHeader ? [platform] : []])
        });
        return proxy;
      };
      if (!cap.convertFileSrc) {
        cap.convertFileSrc = (filePath) => filePath;
      }
      cap.getPlatform = getPlatform;
      cap.handleError = handleError;
      cap.isNativePlatform = isNativePlatform;
      cap.isPluginAvailable = isPluginAvailable;
      cap.registerPlugin = registerPlugin2;
      cap.Exception = CapacitorException;
      cap.DEBUG = !!cap.DEBUG;
      cap.isLoggingEnabled = !!cap.isLoggingEnabled;
      return cap;
    };
    initCapacitorGlobal = (win) => win.Capacitor = createCapacitor(win);
    Capacitor = /* @__PURE__ */ initCapacitorGlobal(typeof globalThis !== "undefined" ? globalThis : typeof self !== "undefined" ? self : typeof window !== "undefined" ? window : typeof global !== "undefined" ? global : {});
    registerPlugin = Capacitor.registerPlugin;
    WebPlugin = class {
      constructor() {
        this.listeners = {};
        this.retainedEventArguments = {};
        this.windowListeners = {};
      }
      addListener(eventName, listenerFunc) {
        let firstListener = false;
        const listeners = this.listeners[eventName];
        if (!listeners) {
          this.listeners[eventName] = [];
          firstListener = true;
        }
        this.listeners[eventName].push(listenerFunc);
        const windowListener = this.windowListeners[eventName];
        if (windowListener && !windowListener.registered) {
          this.addWindowListener(windowListener);
        }
        if (firstListener) {
          this.sendRetainedArgumentsForEvent(eventName);
        }
        const remove = async () => this.removeListener(eventName, listenerFunc);
        const p = Promise.resolve({ remove });
        return p;
      }
      async removeAllListeners() {
        this.listeners = {};
        for (const listener in this.windowListeners) {
          this.removeWindowListener(this.windowListeners[listener]);
        }
        this.windowListeners = {};
      }
      notifyListeners(eventName, data, retainUntilConsumed) {
        const listeners = this.listeners[eventName];
        if (!listeners) {
          if (retainUntilConsumed) {
            let args = this.retainedEventArguments[eventName];
            if (!args) {
              args = [];
            }
            args.push(data);
            this.retainedEventArguments[eventName] = args;
          }
          return;
        }
        listeners.forEach((listener) => listener(data));
      }
      hasListeners(eventName) {
        var _a;
        return !!((_a = this.listeners[eventName]) === null || _a === void 0 ? void 0 : _a.length);
      }
      registerWindowListener(windowEventName, pluginEventName) {
        this.windowListeners[pluginEventName] = {
          registered: false,
          windowEventName,
          pluginEventName,
          handler: (event) => {
            this.notifyListeners(pluginEventName, event);
          }
        };
      }
      unimplemented(msg = "not implemented") {
        return new Capacitor.Exception(msg, ExceptionCode.Unimplemented);
      }
      unavailable(msg = "not available") {
        return new Capacitor.Exception(msg, ExceptionCode.Unavailable);
      }
      async removeListener(eventName, listenerFunc) {
        const listeners = this.listeners[eventName];
        if (!listeners) {
          return;
        }
        const index = listeners.indexOf(listenerFunc);
        this.listeners[eventName].splice(index, 1);
        if (!this.listeners[eventName].length) {
          this.removeWindowListener(this.windowListeners[eventName]);
        }
      }
      addWindowListener(handle) {
        window.addEventListener(handle.windowEventName, handle.handler);
        handle.registered = true;
      }
      removeWindowListener(handle) {
        if (!handle) {
          return;
        }
        window.removeEventListener(handle.windowEventName, handle.handler);
        handle.registered = false;
      }
      sendRetainedArgumentsForEvent(eventName) {
        const args = this.retainedEventArguments[eventName];
        if (!args) {
          return;
        }
        delete this.retainedEventArguments[eventName];
        args.forEach((arg) => {
          this.notifyListeners(eventName, arg);
        });
      }
    };
    encode = (str) => encodeURIComponent(str).replace(/%(2[346B]|5E|60|7C)/g, decodeURIComponent).replace(/[()]/g, escape);
    decode = (str) => str.replace(/(%[\dA-F]{2})+/gi, decodeURIComponent);
    CapacitorCookiesPluginWeb = class extends WebPlugin {
      async getCookies() {
        const cookies = document.cookie;
        const cookieMap = {};
        cookies.split(";").forEach((cookie) => {
          if (cookie.length <= 0)
            return;
          let [key, value] = cookie.replace(/=/, "CAP_COOKIE").split("CAP_COOKIE");
          key = decode(key).trim();
          value = decode(value).trim();
          cookieMap[key] = value;
        });
        return cookieMap;
      }
      async setCookie(options) {
        try {
          const encodedKey = encode(options.key);
          const encodedValue = encode(options.value);
          const expires = options.expires ? `; expires=${options.expires.replace("expires=", "")}` : "";
          const path = (options.path || "/").replace("path=", "");
          const domain = options.url != null && options.url.length > 0 ? `domain=${options.url}` : "";
          document.cookie = `${encodedKey}=${encodedValue || ""}${expires}; path=${path}; ${domain};`;
        } catch (error) {
          return Promise.reject(error);
        }
      }
      async deleteCookie(options) {
        try {
          document.cookie = `${options.key}=; Max-Age=0`;
        } catch (error) {
          return Promise.reject(error);
        }
      }
      async clearCookies() {
        try {
          const cookies = document.cookie.split(";") || [];
          for (const cookie of cookies) {
            document.cookie = cookie.replace(/^ +/, "").replace(/=.*/, `=;expires=${(/* @__PURE__ */ new Date()).toUTCString()};path=/`);
          }
        } catch (error) {
          return Promise.reject(error);
        }
      }
      async clearAllCookies() {
        try {
          await this.clearCookies();
        } catch (error) {
          return Promise.reject(error);
        }
      }
    };
    CapacitorCookies = registerPlugin("CapacitorCookies", {
      web: () => new CapacitorCookiesPluginWeb()
    });
    readBlobAsBase64 = async (blob) => new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        const base64String = reader.result;
        resolve(base64String.indexOf(",") >= 0 ? base64String.split(",")[1] : base64String);
      };
      reader.onerror = (error) => reject(error);
      reader.readAsDataURL(blob);
    });
    normalizeHttpHeaders = (headers = {}) => {
      const originalKeys = Object.keys(headers);
      const loweredKeys = Object.keys(headers).map((k) => k.toLocaleLowerCase());
      const normalized = loweredKeys.reduce((acc, key, index) => {
        acc[key] = headers[originalKeys[index]];
        return acc;
      }, {});
      return normalized;
    };
    buildUrlParams = (params, shouldEncode = true) => {
      if (!params)
        return null;
      const output = Object.entries(params).reduce((accumulator, entry) => {
        const [key, value] = entry;
        let encodedValue;
        let item;
        if (Array.isArray(value)) {
          item = "";
          value.forEach((str) => {
            encodedValue = shouldEncode ? encodeURIComponent(str) : str;
            item += `${key}=${encodedValue}&`;
          });
          item.slice(0, -1);
        } else {
          encodedValue = shouldEncode ? encodeURIComponent(value) : value;
          item = `${key}=${encodedValue}`;
        }
        return `${accumulator}&${item}`;
      }, "");
      return output.substr(1);
    };
    buildRequestInit = (options, extra = {}) => {
      const output = Object.assign({ method: options.method || "GET", headers: options.headers }, extra);
      const headers = normalizeHttpHeaders(options.headers);
      const type = headers["content-type"] || "";
      if (typeof options.data === "string") {
        output.body = options.data;
      } else if (type.includes("application/x-www-form-urlencoded")) {
        const params = new URLSearchParams();
        for (const [key, value] of Object.entries(options.data || {})) {
          params.set(key, value);
        }
        output.body = params.toString();
      } else if (type.includes("multipart/form-data") || options.data instanceof FormData) {
        const form = new FormData();
        if (options.data instanceof FormData) {
          options.data.forEach((value, key) => {
            form.append(key, value);
          });
        } else {
          for (const key of Object.keys(options.data)) {
            form.append(key, options.data[key]);
          }
        }
        output.body = form;
        const headers2 = new Headers(output.headers);
        headers2.delete("content-type");
        output.headers = headers2;
      } else if (type.includes("application/json") || typeof options.data === "object") {
        output.body = JSON.stringify(options.data);
      }
      return output;
    };
    CapacitorHttpPluginWeb = class extends WebPlugin {
      /**
       * Perform an Http request given a set of options
       * @param options Options to build the HTTP request
       */
      async request(options) {
        const requestInit = buildRequestInit(options, options.webFetchExtra);
        const urlParams = buildUrlParams(options.params, options.shouldEncodeUrlParams);
        const url = urlParams ? `${options.url}?${urlParams}` : options.url;
        const response = await fetch(url, requestInit);
        const contentType = response.headers.get("content-type") || "";
        let { responseType = "text" } = response.ok ? options : {};
        if (contentType.includes("application/json")) {
          responseType = "json";
        }
        let data;
        let blob;
        switch (responseType) {
          case "arraybuffer":
          case "blob":
            blob = await response.blob();
            data = await readBlobAsBase64(blob);
            break;
          case "json":
            data = await response.json();
            break;
          case "document":
          case "text":
          default:
            data = await response.text();
        }
        const headers = {};
        response.headers.forEach((value, key) => {
          headers[key] = value;
        });
        return {
          data,
          headers,
          status: response.status,
          url: response.url
        };
      }
      /**
       * Perform an Http GET request given a set of options
       * @param options Options to build the HTTP request
       */
      async get(options) {
        return this.request(Object.assign(Object.assign({}, options), { method: "GET" }));
      }
      /**
       * Perform an Http POST request given a set of options
       * @param options Options to build the HTTP request
       */
      async post(options) {
        return this.request(Object.assign(Object.assign({}, options), { method: "POST" }));
      }
      /**
       * Perform an Http PUT request given a set of options
       * @param options Options to build the HTTP request
       */
      async put(options) {
        return this.request(Object.assign(Object.assign({}, options), { method: "PUT" }));
      }
      /**
       * Perform an Http PATCH request given a set of options
       * @param options Options to build the HTTP request
       */
      async patch(options) {
        return this.request(Object.assign(Object.assign({}, options), { method: "PATCH" }));
      }
      /**
       * Perform an Http DELETE request given a set of options
       * @param options Options to build the HTTP request
       */
      async delete(options) {
        return this.request(Object.assign(Object.assign({}, options), { method: "DELETE" }));
      }
    };
    CapacitorHttp = registerPlugin("CapacitorHttp", {
      web: () => new CapacitorHttpPluginWeb()
    });
  }
});

// node_modules/@capgo/capacitor-social-login/dist/esm/base.js
var BaseSocialLogin;
var init_base = __esm({
  "node_modules/@capgo/capacitor-social-login/dist/esm/base.js"() {
    init_dist();
    BaseSocialLogin = class extends WebPlugin {
      constructor() {
        super();
      }
      parseJwt(token) {
        const base64Url = token.split(".")[1];
        const base64 = base64Url.replace(/-/g, "+").replace(/_/g, "/");
        const jsonPayload = decodeURIComponent(atob(base64).split("").map((c) => {
          return "%" + ("00" + c.charCodeAt(0).toString(16)).slice(-2);
        }).join(""));
        return JSON.parse(jsonPayload);
      }
      async loadScript(src) {
        return new Promise((resolve, reject) => {
          const script = document.createElement("script");
          script.src = src;
          script.async = true;
          script.onload = () => {
            resolve();
          };
          script.onerror = reject;
          document.body.appendChild(script);
        });
      }
    };
    BaseSocialLogin.OAUTH_STATE_KEY = "social_login_oauth_pending";
  }
});

// node_modules/@capgo/capacitor-social-login/dist/esm/apple-provider.js
var AppleSocialLogin;
var init_apple_provider = __esm({
  "node_modules/@capgo/capacitor-social-login/dist/esm/apple-provider.js"() {
    init_base();
    AppleSocialLogin = class extends BaseSocialLogin {
      constructor() {
        super(...arguments);
        this.clientId = null;
        this.redirectUrl = null;
        this.scriptLoaded = false;
        this.scriptUrl = "https://appleid.cdn-apple.com/appleauth/static/jsapi/appleid/1/en_US/appleid.auth.js";
        this.useProperTokenExchange = false;
      }
      async initialize(clientId, redirectUrl, useProperTokenExchange = false) {
        this.clientId = clientId;
        this.redirectUrl = redirectUrl || null;
        this.useProperTokenExchange = useProperTokenExchange;
        if (clientId) {
          await this.loadAppleScript();
        }
      }
      async login(options) {
        if (!this.clientId) {
          throw new Error("Apple Client ID not set. Call initialize() first.");
        }
        if (!this.scriptLoaded) {
          throw new Error("Apple Sign-In script not loaded.");
        }
        return new Promise((resolve, reject) => {
          var _a, _b;
          AppleID.auth.init({
            clientId: (_a = this.clientId) !== null && _a !== void 0 ? _a : "",
            scope: ((_b = options.scopes) === null || _b === void 0 ? void 0 : _b.join(" ")) || "name email",
            redirectURI: this.redirectUrl || window.location.href,
            state: options.state,
            nonce: options.nonce,
            usePopup: true
          });
          AppleID.auth.signIn().then((res) => {
            var _a2, _b2, _c, _d, _e;
            let accessToken = null;
            if (this.useProperTokenExchange) {
              accessToken = null;
            } else {
              accessToken = {
                token: res.authorization.code || ""
              };
            }
            const result = Object.assign({ profile: {
              user: res.user || "",
              email: ((_a2 = res.user) === null || _a2 === void 0 ? void 0 : _a2.email) || null,
              givenName: ((_c = (_b2 = res.user) === null || _b2 === void 0 ? void 0 : _b2.name) === null || _c === void 0 ? void 0 : _c.firstName) || null,
              familyName: ((_e = (_d = res.user) === null || _d === void 0 ? void 0 : _d.name) === null || _e === void 0 ? void 0 : _e.lastName) || null
            }, accessToken, idToken: res.authorization.id_token || null }, this.useProperTokenExchange && { authorizationCode: res.authorization.code });
            resolve({ provider: "apple", result });
          }).catch((error) => {
            reject(error);
          });
        });
      }
      async logout() {
        console.log("Apple logout: Session should be managed on the client side");
      }
      async isLoggedIn() {
        console.log("Apple login status should be managed on the client side");
        return { isLoggedIn: false };
      }
      async getAuthorizationCode() {
        console.log("Apple authorization code should be stored during login");
        throw new Error("Apple authorization code not available");
      }
      async refresh() {
        console.log("Apple refresh not available on web");
      }
      async loadAppleScript() {
        if (this.scriptLoaded)
          return;
        return this.loadScript(this.scriptUrl).then(() => {
          this.scriptLoaded = true;
        });
      }
    };
  }
});

// node_modules/@capgo/capacitor-social-login/dist/esm/facebook-provider.js
var FacebookSocialLogin;
var init_facebook_provider = __esm({
  "node_modules/@capgo/capacitor-social-login/dist/esm/facebook-provider.js"() {
    init_base();
    FacebookSocialLogin = class extends BaseSocialLogin {
      constructor() {
        super(...arguments);
        this.appId = null;
        this.scriptLoaded = false;
        this.locale = "en_US";
      }
      async initialize(appId, locale) {
        this.appId = appId;
        if (locale) {
          this.locale = locale;
        }
        if (appId) {
          await this.loadFacebookScript(this.locale);
          FB.init({
            appId: this.appId,
            version: "v17.0",
            xfbml: true,
            cookie: true
          });
        }
      }
      async login(options) {
        if (!this.appId) {
          throw new Error("Facebook App ID not set. Call initialize() first.");
        }
        return new Promise((resolve, reject) => {
          FB.login((response) => {
            if (response.status === "connected") {
              FB.api("/me", { fields: "id,name,email,picture" }, (userInfo) => {
                var _a, _b;
                const result = {
                  accessToken: {
                    token: response.authResponse.accessToken,
                    userId: response.authResponse.userID
                  },
                  profile: {
                    userID: userInfo.id,
                    name: userInfo.name,
                    email: userInfo.email || null,
                    imageURL: ((_b = (_a = userInfo.picture) === null || _a === void 0 ? void 0 : _a.data) === null || _b === void 0 ? void 0 : _b.url) || null,
                    friendIDs: [],
                    birthday: null,
                    ageRange: null,
                    gender: null,
                    location: null,
                    hometown: null,
                    profileURL: null
                  },
                  idToken: null
                };
                resolve({ provider: "facebook", result });
              });
            } else {
              reject(new Error("Facebook login failed"));
            }
          }, { scope: options.permissions.join(",") });
        });
      }
      async logout() {
        return new Promise((resolve) => {
          FB.logout(() => resolve());
        });
      }
      async isLoggedIn() {
        return new Promise((resolve) => {
          FB.getLoginStatus((response) => {
            resolve({ isLoggedIn: response.status === "connected" });
          });
        });
      }
      async getAuthorizationCode() {
        return new Promise((resolve, reject) => {
          FB.getLoginStatus((response) => {
            var _a;
            if (response.status === "connected") {
              resolve({ accessToken: ((_a = response.authResponse) === null || _a === void 0 ? void 0 : _a.accessToken) || "" });
            } else {
              reject(new Error("No Facebook authorization code available"));
            }
          });
        });
      }
      async refresh(options) {
        await this.login(options);
      }
      async loadFacebookScript(locale) {
        if (this.scriptLoaded)
          return;
        const existingScript = document.querySelector('script[src*="connect.facebook.net"]');
        if (existingScript) {
          existingScript.remove();
        }
        return this.loadScript(`https://connect.facebook.net/${locale}/sdk.js`).then(() => {
          this.scriptLoaded = true;
        });
      }
    };
  }
});

// node_modules/@capgo/capacitor-social-login/dist/esm/google-provider.js
var GoogleSocialLogin;
var init_google_provider = __esm({
  "node_modules/@capgo/capacitor-social-login/dist/esm/google-provider.js"() {
    init_base();
    GoogleSocialLogin = class extends BaseSocialLogin {
      constructor() {
        super(...arguments);
        this.clientId = null;
        this.loginType = "online";
        this.GOOGLE_TOKEN_REQUEST_URL = "https://www.googleapis.com/oauth2/v3/tokeninfo";
        this.GOOGLE_STATE_KEY = "capgo_social_login_google_state";
      }
      async initialize(clientId, mode, hostedDomain, redirectUrl) {
        this.clientId = clientId;
        if (mode) {
          this.loginType = mode;
        }
        this.hostedDomain = hostedDomain;
        this.redirectUrl = redirectUrl;
      }
      async login(options) {
        if (!this.clientId) {
          throw new Error("Google Client ID not set. Call initialize() first.");
        }
        let scopes = options.scopes || [];
        if (scopes.length > 0) {
          if (!scopes.includes("https://www.googleapis.com/auth/userinfo.email")) {
            scopes.push("https://www.googleapis.com/auth/userinfo.email");
          }
          if (!scopes.includes("https://www.googleapis.com/auth/userinfo.profile")) {
            scopes.push("https://www.googleapis.com/auth/userinfo.profile");
          }
          if (!scopes.includes("openid")) {
            scopes.push("openid");
          }
        } else {
          scopes = [
            "https://www.googleapis.com/auth/userinfo.email",
            "https://www.googleapis.com/auth/userinfo.profile",
            "openid"
          ];
        }
        const nonce = options.nonce || Math.random().toString(36).substring(2);
        return this.traditionalOAuth({
          scopes,
          nonce,
          hostedDomain: this.hostedDomain,
          prompt: options.prompt
        });
      }
      async logout() {
        if (this.loginType === "offline") {
          return Promise.reject("Offline login doesn't store tokens. logout is not available");
        }
        const state = this.getGoogleState();
        if (!state)
          return;
        await this.rawLogoutGoogle(state.accessToken);
      }
      async isLoggedIn() {
        if (this.loginType === "offline") {
          return Promise.reject("Offline login doesn't store tokens. isLoggedIn is not available");
        }
        const state = this.getGoogleState();
        if (!state)
          return { isLoggedIn: false };
        try {
          const isValidAccessToken = await this.accessTokenIsValid(state.accessToken);
          const isValidIdToken = this.idTokenValid(state.idToken);
          if (isValidAccessToken && isValidIdToken) {
            return { isLoggedIn: true };
          } else {
            try {
              await this.rawLogoutGoogle(state.accessToken, false);
            } catch (e) {
              console.error("Access token is not valid, but cannot logout", e);
            }
            return { isLoggedIn: false };
          }
        } catch (e) {
          return Promise.reject(e);
        }
      }
      async getAuthorizationCode() {
        if (this.loginType === "offline") {
          return Promise.reject("Offline login doesn't store tokens. getAuthorizationCode is not available");
        }
        const state = this.getGoogleState();
        if (!state)
          throw new Error("No Google authorization code available");
        try {
          const isValidAccessToken = await this.accessTokenIsValid(state.accessToken);
          const isValidIdToken = this.idTokenValid(state.idToken);
          if (isValidAccessToken && isValidIdToken) {
            return { accessToken: state.accessToken, jwt: state.idToken };
          } else {
            try {
              await this.rawLogoutGoogle(state.accessToken, false);
            } catch (e) {
              console.error("Access token is not valid, but cannot logout", e);
            }
            throw new Error("No Google authorization code available");
          }
        } catch (e) {
          return Promise.reject(e);
        }
      }
      async refresh() {
        return Promise.reject("Not implemented");
      }
      handleOAuthRedirect(url) {
        const paramsRaw = url.searchParams;
        const errorInParams = paramsRaw.get("error");
        if (errorInParams) {
          localStorage.removeItem(BaseSocialLogin.OAUTH_STATE_KEY);
          const errorDescription = paramsRaw.get("error_description") || errorInParams;
          return { error: errorDescription };
        }
        const code = paramsRaw.get("code");
        if (code && paramsRaw.has("scope")) {
          return {
            provider: "google",
            result: {
              serverAuthCode: code,
              responseType: "offline"
            }
          };
        }
        const hash = url.hash.substring(1);
        console.log("handleOAuthRedirect", url.hash);
        if (!hash)
          return null;
        const params = new URLSearchParams(hash);
        const error = params.get("error");
        if (error) {
          localStorage.removeItem(BaseSocialLogin.OAUTH_STATE_KEY);
          const errorDescription = params.get("error_description") || error;
          return { error: errorDescription };
        }
        console.log("handleOAuthRedirect ok");
        const accessToken = params.get("access_token");
        const idToken = params.get("id_token");
        if (accessToken && idToken) {
          localStorage.removeItem(BaseSocialLogin.OAUTH_STATE_KEY);
          const profile = this.parseJwt(idToken);
          return {
            provider: "google",
            result: {
              accessToken: {
                token: accessToken
              },
              idToken,
              profile: {
                email: profile.email || null,
                familyName: profile.family_name || null,
                givenName: profile.given_name || null,
                id: profile.sub || null,
                name: profile.name || null,
                imageUrl: profile.picture || null
              },
              responseType: "online"
            }
          };
        }
        return null;
      }
      async accessTokenIsValid(accessToken) {
        const url = `${this.GOOGLE_TOKEN_REQUEST_URL}?access_token=${encodeURIComponent(accessToken)}`;
        try {
          const response = await fetch(url);
          if (!response.ok) {
            console.log(`Invalid response from ${this.GOOGLE_TOKEN_REQUEST_URL}. Response not successful. Status code: ${response.status}. Assuming that the token is not valid`);
            return false;
          }
          const responseBody = await response.text();
          if (!responseBody) {
            console.error(`Invalid response from ${this.GOOGLE_TOKEN_REQUEST_URL}. Response body is null`);
            throw new Error(`Invalid response from ${this.GOOGLE_TOKEN_REQUEST_URL}. Response body is null`);
          }
          let jsonObject;
          try {
            jsonObject = JSON.parse(responseBody);
          } catch (e) {
            console.error(`Invalid response from ${this.GOOGLE_TOKEN_REQUEST_URL}. Response body is not valid JSON. Error: ${e}`);
            throw new Error(`Invalid response from ${this.GOOGLE_TOKEN_REQUEST_URL}. Response body is not valid JSON. Error: ${e}`);
          }
          const expiresInStr = jsonObject["expires_in"];
          if (expiresInStr === void 0 || expiresInStr === null) {
            console.error(`Invalid response from ${this.GOOGLE_TOKEN_REQUEST_URL}. Response JSON does not include 'expires_in'.`);
            throw new Error(`Invalid response from ${this.GOOGLE_TOKEN_REQUEST_URL}. Response JSON does not include 'expires_in'.`);
          }
          let expiresInInt;
          try {
            expiresInInt = parseInt(expiresInStr, 10);
            if (isNaN(expiresInInt)) {
              throw new Error(`'expires_in' is not a valid integer`);
            }
          } catch (e) {
            console.error(`Invalid response from ${this.GOOGLE_TOKEN_REQUEST_URL}. 'expires_in': ${expiresInStr} is not a valid integer. Error: ${e}`);
            throw new Error(`Invalid response from ${this.GOOGLE_TOKEN_REQUEST_URL}. 'expires_in': ${expiresInStr} is not a valid integer. Error: ${e}`);
          }
          return expiresInInt > 5;
        } catch (error) {
          console.error(error);
          throw error;
        }
      }
      idTokenValid(idToken) {
        try {
          const parsed = this.parseJwt(idToken);
          const currentTime = Math.ceil(Date.now() / 1e3) + 5;
          return parsed.exp && currentTime < parsed.exp;
        } catch (e) {
          return false;
        }
      }
      async rawLogoutGoogle(accessToken, tokenValid = null) {
        if (tokenValid === null) {
          tokenValid = await this.accessTokenIsValid(accessToken);
        }
        if (tokenValid === true) {
          try {
            await fetch(`https://accounts.google.com/o/oauth2/revoke?token=${encodeURIComponent(accessToken)}`);
            this.clearStateGoogle();
          } catch (e) {
          }
          return;
        } else {
          this.clearStateGoogle();
          return;
        }
      }
      persistStateGoogle(accessToken, idToken) {
        try {
          window.localStorage.setItem(this.GOOGLE_STATE_KEY, JSON.stringify({ accessToken, idToken }));
        } catch (e) {
          console.error("Cannot persist state google", e);
        }
      }
      clearStateGoogle() {
        try {
          window.localStorage.removeItem(this.GOOGLE_STATE_KEY);
        } catch (e) {
          console.error("Cannot clear state google", e);
        }
      }
      getGoogleState() {
        try {
          const state = window.localStorage.getItem(this.GOOGLE_STATE_KEY);
          if (!state)
            return null;
          const { accessToken, idToken } = JSON.parse(state);
          return { accessToken, idToken };
        } catch (e) {
          console.error("Cannot get state google", e);
          return null;
        }
      }
      async traditionalOAuth({ scopes, hostedDomain, nonce, prompt }) {
        var _a;
        const uniqueScopes = [.../* @__PURE__ */ new Set([...scopes || [], "openid"])];
        const params = new URLSearchParams(Object.assign(Object.assign({ client_id: (_a = this.clientId) !== null && _a !== void 0 ? _a : "", redirect_uri: this.redirectUrl || window.location.origin + window.location.pathname, response_type: this.loginType === "offline" ? "code" : "token id_token", scope: uniqueScopes.join(" ") }, nonce && { nonce }), { include_granted_scopes: "true", state: "popup" }));
        if (hostedDomain !== void 0) {
          params.append("hd", hostedDomain);
        }
        if (prompt !== void 0) {
          params.append("prompt", prompt);
        }
        const url = `https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`;
        const width = 500;
        const height = 600;
        const left = window.screenX + (window.outerWidth - width) / 2;
        const top = window.screenY + (window.outerHeight - height) / 2;
        localStorage.setItem(BaseSocialLogin.OAUTH_STATE_KEY, JSON.stringify({ provider: "google", loginType: this.loginType }));
        const popup = window.open(url, "Google Sign In", `width=${width},height=${height},left=${left},top=${top},popup=1`);
        let popupClosedInterval;
        let timeoutHandle;
        return new Promise((resolve, reject) => {
          if (!popup) {
            reject(new Error("Failed to open popup"));
            return;
          }
          const handleMessage = (event) => {
            var _a2, _b, _c, _d;
            if (event.origin !== window.location.origin || ((_b = (_a2 = event.data) === null || _a2 === void 0 ? void 0 : _a2.source) === null || _b === void 0 ? void 0 : _b.startsWith("angular")))
              return;
            if (((_c = event.data) === null || _c === void 0 ? void 0 : _c.type) === "oauth-response") {
              window.removeEventListener("message", handleMessage);
              clearInterval(popupClosedInterval);
              clearTimeout(timeoutHandle);
              if (this.loginType === "online") {
                const { accessToken, idToken } = event.data;
                if (accessToken && idToken) {
                  const profile = this.parseJwt(idToken);
                  this.persistStateGoogle(accessToken.token, idToken);
                  resolve({
                    provider: "google",
                    result: {
                      accessToken: {
                        token: accessToken.token
                      },
                      idToken,
                      profile: {
                        email: profile.email || null,
                        familyName: profile.family_name || null,
                        givenName: profile.given_name || null,
                        id: profile.sub || null,
                        name: profile.name || null,
                        imageUrl: profile.picture || null
                      },
                      responseType: "online"
                    }
                  });
                }
              } else {
                const { serverAuthCode } = event.data;
                resolve({
                  provider: "google",
                  result: {
                    responseType: "offline",
                    serverAuthCode
                  }
                });
              }
            } else if (((_d = event.data) === null || _d === void 0 ? void 0 : _d.type) === "oauth-error") {
              window.removeEventListener("message", handleMessage);
              clearInterval(popupClosedInterval);
              clearTimeout(timeoutHandle);
              const errorMessage = event.data.error || "User cancelled the OAuth flow";
              reject(new Error(errorMessage));
            }
          };
          window.addEventListener("message", handleMessage);
          timeoutHandle = setTimeout(() => {
            clearTimeout(timeoutHandle);
            window.removeEventListener("message", handleMessage);
            popup.close();
            reject(new Error("OAuth timeout"));
          }, 3e5);
          popupClosedInterval = setInterval(() => {
            if (popup.closed) {
              clearInterval(popupClosedInterval);
              reject(new Error("Popup closed"));
            }
          }, 1e3);
        });
      }
    };
  }
});

// node_modules/@capgo/capacitor-social-login/dist/esm/twitter-provider.js
var __rest, TwitterSocialLogin;
var init_twitter_provider = __esm({
  "node_modules/@capgo/capacitor-social-login/dist/esm/twitter-provider.js"() {
    init_base();
    __rest = function(s, e) {
      var t = {};
      for (var p in s) if (Object.prototype.hasOwnProperty.call(s, p) && e.indexOf(p) < 0)
        t[p] = s[p];
      if (s != null && typeof Object.getOwnPropertySymbols === "function")
        for (var i = 0, p = Object.getOwnPropertySymbols(s); i < p.length; i++) {
          if (e.indexOf(p[i]) < 0 && Object.prototype.propertyIsEnumerable.call(s, p[i]))
            t[p[i]] = s[p[i]];
        }
      return t;
    };
    TwitterSocialLogin = class extends BaseSocialLogin {
      constructor() {
        super(...arguments);
        this.clientId = null;
        this.redirectUrl = null;
        this.defaultScopes = ["tweet.read", "users.read"];
        this.forceLogin = false;
        this.TOKENS_KEY = "capgo_social_login_twitter_tokens_v1";
        this.STATE_PREFIX = "capgo_social_login_twitter_state_";
      }
      async initialize(clientId, redirectUrl, defaultScopes, forceLogin, audience) {
        this.clientId = clientId;
        this.redirectUrl = redirectUrl !== null && redirectUrl !== void 0 ? redirectUrl : null;
        if (defaultScopes === null || defaultScopes === void 0 ? void 0 : defaultScopes.length) {
          this.defaultScopes = defaultScopes;
        }
        this.forceLogin = forceLogin !== null && forceLogin !== void 0 ? forceLogin : false;
        this.audience = audience !== null && audience !== void 0 ? audience : void 0;
      }
      async login(options) {
        var _a, _b, _c, _d, _e, _f;
        if (!this.clientId) {
          throw new Error("Twitter Client ID not configured. Call initialize() first.");
        }
        const redirectUri = (_b = (_a = options.redirectUrl) !== null && _a !== void 0 ? _a : this.redirectUrl) !== null && _b !== void 0 ? _b : window.location.origin + window.location.pathname;
        const scopes = ((_c = options.scopes) === null || _c === void 0 ? void 0 : _c.length) ? options.scopes : this.defaultScopes;
        const state = (_d = options.state) !== null && _d !== void 0 ? _d : this.generateState();
        const codeVerifier = (_e = options.codeVerifier) !== null && _e !== void 0 ? _e : this.generateCodeVerifier();
        const codeChallenge = await this.generateCodeChallenge(codeVerifier);
        this.persistPendingLogin(state, {
          codeVerifier,
          redirectUri,
          scopes
        });
        localStorage.setItem(BaseSocialLogin.OAUTH_STATE_KEY, JSON.stringify({ provider: "twitter", state }));
        const params = new URLSearchParams({
          response_type: "code",
          client_id: this.clientId,
          redirect_uri: redirectUri,
          scope: scopes.join(" "),
          state,
          code_challenge: codeChallenge,
          code_challenge_method: "S256"
        });
        if (((_f = options.forceLogin) !== null && _f !== void 0 ? _f : this.forceLogin) === true) {
          params.set("force_login", "true");
        }
        if (this.audience) {
          params.set("audience", this.audience);
        }
        const authUrl = `https://x.com/i/oauth2/authorize?${params.toString()}`;
        const width = 500;
        const height = 650;
        const left = window.screenX + (window.outerWidth - width) / 2;
        const top = window.screenY + (window.outerHeight - height) / 2;
        const popup = window.open(authUrl, "XLogin", `width=${width},height=${height},left=${left},top=${top},popup=1`);
        return new Promise((resolve, reject) => {
          if (!popup) {
            reject(new Error("Unable to open login window. Please allow popups."));
            return;
          }
          const cleanup = (messageHandler2, timeoutHandle2, intervalHandle) => {
            window.removeEventListener("message", messageHandler2);
            clearTimeout(timeoutHandle2);
            clearInterval(intervalHandle);
          };
          const messageHandler = (event) => {
            var _a2, _b2, _c2, _d2;
            if (event.origin !== window.location.origin) {
              return;
            }
            if (((_a2 = event.data) === null || _a2 === void 0 ? void 0 : _a2.type) === "oauth-response") {
              if (((_b2 = event.data) === null || _b2 === void 0 ? void 0 : _b2.provider) && event.data.provider !== "twitter") {
                return;
              }
              cleanup(messageHandler, timeoutHandle, popupClosedInterval);
              const _e2 = event.data, { provider: _ignoredProvider } = _e2, payload = __rest(_e2, ["provider"]);
              resolve({
                provider: "twitter",
                result: payload
              });
            } else if (((_c2 = event.data) === null || _c2 === void 0 ? void 0 : _c2.type) === "oauth-error") {
              if (((_d2 = event.data) === null || _d2 === void 0 ? void 0 : _d2.provider) && event.data.provider !== "twitter") {
                return;
              }
              cleanup(messageHandler, timeoutHandle, popupClosedInterval);
              reject(new Error(event.data.error || "Twitter login was cancelled."));
            }
          };
          window.addEventListener("message", messageHandler);
          const timeoutHandle = window.setTimeout(() => {
            window.removeEventListener("message", messageHandler);
            popup.close();
            reject(new Error("Twitter login timed out."));
          }, 3e5);
          const popupClosedInterval = window.setInterval(() => {
            if (popup.closed) {
              window.removeEventListener("message", messageHandler);
              clearInterval(popupClosedInterval);
              clearTimeout(timeoutHandle);
              reject(new Error("Twitter login window was closed."));
            }
          }, 1e3);
        });
      }
      async logout() {
        localStorage.removeItem(this.TOKENS_KEY);
      }
      async isLoggedIn() {
        const tokens = this.getStoredTokens();
        if (!tokens) {
          return { isLoggedIn: false };
        }
        const isValid = tokens.expiresAt > Date.now();
        if (!isValid) {
          localStorage.removeItem(this.TOKENS_KEY);
        }
        return { isLoggedIn: isValid };
      }
      async getAuthorizationCode() {
        const tokens = this.getStoredTokens();
        if (!tokens) {
          throw new Error("Twitter access token is not available.");
        }
        return {
          accessToken: tokens.accessToken
        };
      }
      async refresh() {
        const tokens = this.getStoredTokens();
        if (!(tokens === null || tokens === void 0 ? void 0 : tokens.refreshToken)) {
          throw new Error("No Twitter refresh token is available. Include offline.access scope to receive one.");
        }
        await this.refreshWithRefreshToken(tokens.refreshToken);
      }
      async handleOAuthRedirect(url, expectedState) {
        const params = url.searchParams;
        const stateFromUrl = expectedState !== null && expectedState !== void 0 ? expectedState : params.get("state");
        if (!stateFromUrl) {
          return null;
        }
        const pending = this.consumePendingLogin(stateFromUrl);
        if (!pending) {
          localStorage.removeItem(BaseSocialLogin.OAUTH_STATE_KEY);
          return { error: "Twitter login session expired or state mismatch." };
        }
        const error = params.get("error");
        if (error) {
          localStorage.removeItem(BaseSocialLogin.OAUTH_STATE_KEY);
          return { error: params.get("error_description") || error };
        }
        const code = params.get("code");
        if (!code) {
          localStorage.removeItem(BaseSocialLogin.OAUTH_STATE_KEY);
          return { error: "Twitter authorization code missing from redirect." };
        }
        try {
          const tokens = await this.exchangeAuthorizationCode(code, pending);
          const profile = await this.fetchProfile(tokens.access_token);
          const expiresAt = Date.now() + tokens.expires_in * 1e3;
          const scopeArray = tokens.scope.split(" ").filter(Boolean);
          this.persistTokens({
            accessToken: tokens.access_token,
            refreshToken: tokens.refresh_token,
            expiresAt,
            scope: scopeArray,
            tokenType: tokens.token_type,
            userId: profile.id,
            profile
          });
          return {
            provider: "twitter",
            result: {
              accessToken: {
                token: tokens.access_token,
                tokenType: tokens.token_type,
                expires: new Date(expiresAt).toISOString(),
                userId: profile.id
              },
              refreshToken: tokens.refresh_token,
              scope: scopeArray,
              tokenType: tokens.token_type,
              expiresIn: tokens.expires_in,
              profile
            }
          };
        } catch (err) {
          if (err instanceof Error) {
            return { error: err.message };
          }
          return { error: "Twitter login failed unexpectedly." };
        } finally {
          localStorage.removeItem(BaseSocialLogin.OAUTH_STATE_KEY);
        }
      }
      async exchangeAuthorizationCode(code, pending) {
        var _a;
        const params = new URLSearchParams({
          grant_type: "authorization_code",
          client_id: (_a = this.clientId) !== null && _a !== void 0 ? _a : "",
          code,
          redirect_uri: pending.redirectUri,
          code_verifier: pending.codeVerifier
        });
        const response = await fetch("https://api.x.com/2/oauth2/token", {
          method: "POST",
          headers: {
            "Content-Type": "application/x-www-form-urlencoded"
          },
          body: params.toString()
        });
        if (!response.ok) {
          const text = await response.text();
          throw new Error(`Twitter token exchange failed (${response.status}): ${text}`);
        }
        return await response.json();
      }
      async refreshWithRefreshToken(refreshToken) {
        var _a, _b;
        const params = new URLSearchParams({
          grant_type: "refresh_token",
          refresh_token: refreshToken,
          client_id: (_a = this.clientId) !== null && _a !== void 0 ? _a : ""
        });
        const response = await fetch("https://api.x.com/2/oauth2/token", {
          method: "POST",
          headers: {
            "Content-Type": "application/x-www-form-urlencoded"
          },
          body: params.toString()
        });
        if (!response.ok) {
          const text = await response.text();
          throw new Error(`Twitter refresh failed (${response.status}): ${text}`);
        }
        const tokens = await response.json();
        const profile = await this.fetchProfile(tokens.access_token);
        const expiresAt = Date.now() + tokens.expires_in * 1e3;
        const scopeArray = tokens.scope.split(" ").filter(Boolean);
        this.persistTokens({
          accessToken: tokens.access_token,
          refreshToken: (_b = tokens.refresh_token) !== null && _b !== void 0 ? _b : refreshToken,
          expiresAt,
          scope: scopeArray,
          tokenType: tokens.token_type,
          userId: profile.id,
          profile
        });
      }
      async fetchProfile(accessToken) {
        var _a, _b, _c, _d;
        const fields = ["profile_image_url", "verified", "name", "username"];
        const response = await fetch(`https://api.x.com/2/users/me?user.fields=${fields.join(",")}`, {
          headers: {
            Authorization: `Bearer ${accessToken}`
          }
        });
        if (!response.ok) {
          const text = await response.text();
          throw new Error(`Unable to fetch Twitter profile (${response.status}): ${text}`);
        }
        const payload = await response.json();
        if (!payload.data) {
          throw new Error("Twitter profile payload is missing data.");
        }
        return {
          id: payload.data.id,
          username: payload.data.username,
          name: (_a = payload.data.name) !== null && _a !== void 0 ? _a : null,
          profileImageUrl: (_b = payload.data.profile_image_url) !== null && _b !== void 0 ? _b : null,
          verified: (_c = payload.data.verified) !== null && _c !== void 0 ? _c : false,
          email: (_d = payload.data.email) !== null && _d !== void 0 ? _d : null
        };
      }
      persistTokens(tokens) {
        localStorage.setItem(this.TOKENS_KEY, JSON.stringify(tokens));
      }
      getStoredTokens() {
        const raw = localStorage.getItem(this.TOKENS_KEY);
        if (!raw) {
          return null;
        }
        try {
          return JSON.parse(raw);
        } catch (err) {
          console.warn("Failed to parse stored Twitter tokens", err);
          return null;
        }
      }
      persistPendingLogin(state, payload) {
        localStorage.setItem(`${this.STATE_PREFIX}${state}`, JSON.stringify(payload));
      }
      consumePendingLogin(state) {
        const key = `${this.STATE_PREFIX}${state}`;
        const raw = localStorage.getItem(key);
        localStorage.removeItem(key);
        if (!raw) {
          return null;
        }
        try {
          return JSON.parse(raw);
        } catch (err) {
          console.warn("Failed to parse pending Twitter login payload", err);
          return null;
        }
      }
      generateState() {
        return [...crypto.getRandomValues(new Uint8Array(16))].map((b) => b.toString(16).padStart(2, "0")).join("");
      }
      generateCodeVerifier() {
        const array = new Uint8Array(64);
        crypto.getRandomValues(array);
        return Array.from(array).map((b) => "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789-._~"[b % 66]).join("");
      }
      async generateCodeChallenge(codeVerifier) {
        const encoder = new TextEncoder();
        const data = encoder.encode(codeVerifier);
        const digest = await crypto.subtle.digest("SHA-256", data);
        return this.base64UrlEncode(new Uint8Array(digest));
      }
      base64UrlEncode(buffer) {
        let binary = "";
        buffer.forEach((b) => binary += String.fromCharCode(b));
        return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
      }
    };
  }
});

// node_modules/@capgo/capacitor-social-login/dist/esm/web.js
var web_exports = {};
__export(web_exports, {
  SocialLoginWeb: () => SocialLoginWeb
});
var SocialLoginWeb;
var init_web = __esm({
  "node_modules/@capgo/capacitor-social-login/dist/esm/web.js"() {
    init_dist();
    init_apple_provider();
    init_facebook_provider();
    init_google_provider();
    init_twitter_provider();
    SocialLoginWeb = class _SocialLoginWeb extends WebPlugin {
      constructor() {
        super();
        this.googleProvider = new GoogleSocialLogin();
        this.appleProvider = new AppleSocialLogin();
        this.facebookProvider = new FacebookSocialLogin();
        this.twitterProvider = new TwitterSocialLogin();
        if (localStorage.getItem(_SocialLoginWeb.OAUTH_STATE_KEY)) {
          console.log("OAUTH_STATE_KEY found");
          this.handleOAuthRedirect().catch((error) => {
            console.error("Failed to finish OAuth redirect", error);
            window.close();
          });
        }
      }
      async handleOAuthRedirect() {
        var _a, _b, _c;
        const url = new URL(window.location.href);
        const stateRaw = localStorage.getItem(_SocialLoginWeb.OAUTH_STATE_KEY);
        let provider = null;
        let state;
        if (stateRaw) {
          try {
            const parsed = JSON.parse(stateRaw);
            provider = (_a = parsed.provider) !== null && _a !== void 0 ? _a : null;
            state = parsed.state;
          } catch (_d) {
            provider = stateRaw === "true" ? "google" : null;
          }
        }
        let result = null;
        switch (provider) {
          case "twitter":
            result = await this.twitterProvider.handleOAuthRedirect(url, state);
            break;
          case "google":
          default:
            result = this.googleProvider.handleOAuthRedirect(url);
            break;
        }
        if (!result) {
          return;
        }
        if ("error" in result) {
          const resolvedProvider = provider !== null && provider !== void 0 ? provider : null;
          (_b = window.opener) === null || _b === void 0 ? void 0 : _b.postMessage({
            type: "oauth-error",
            provider: resolvedProvider,
            error: result.error
          }, window.location.origin);
        } else {
          (_c = window.opener) === null || _c === void 0 ? void 0 : _c.postMessage(Object.assign({ type: "oauth-response", provider: result.provider }, result.result), window.location.origin);
        }
        window.close();
      }
      async initialize(options) {
        var _a, _b, _c, _d;
        const initPromises = [];
        if ((_a = options.google) === null || _a === void 0 ? void 0 : _a.webClientId) {
          initPromises.push(this.googleProvider.initialize(options.google.webClientId, options.google.mode, options.google.hostedDomain, options.google.redirectUrl));
        }
        if ((_b = options.apple) === null || _b === void 0 ? void 0 : _b.clientId) {
          initPromises.push(this.appleProvider.initialize(options.apple.clientId, options.apple.redirectUrl, options.apple.useProperTokenExchange));
        }
        if ((_c = options.facebook) === null || _c === void 0 ? void 0 : _c.appId) {
          initPromises.push(this.facebookProvider.initialize(options.facebook.appId, options.facebook.locale));
        }
        if ((_d = options.twitter) === null || _d === void 0 ? void 0 : _d.clientId) {
          initPromises.push(this.twitterProvider.initialize(options.twitter.clientId, options.twitter.redirectUrl, options.twitter.defaultScopes, options.twitter.forceLogin, options.twitter.audience));
        }
        await Promise.all(initPromises);
      }
      async login(options) {
        switch (options.provider) {
          case "google":
            return this.googleProvider.login(options.options);
          case "apple":
            return this.appleProvider.login(options.options);
          case "facebook":
            return this.facebookProvider.login(options.options);
          case "twitter":
            return this.twitterProvider.login(options.options);
          default:
            throw new Error(`Login for ${options.provider} is not implemented on web`);
        }
      }
      async logout(options) {
        switch (options.provider) {
          case "google":
            return this.googleProvider.logout();
          case "apple":
            return this.appleProvider.logout();
          case "facebook":
            return this.facebookProvider.logout();
          case "twitter":
            return this.twitterProvider.logout();
          default:
            throw new Error(`Logout for ${options.provider} is not implemented`);
        }
      }
      async isLoggedIn(options) {
        switch (options.provider) {
          case "google":
            return this.googleProvider.isLoggedIn();
          case "apple":
            return this.appleProvider.isLoggedIn();
          case "facebook":
            return this.facebookProvider.isLoggedIn();
          case "twitter":
            return this.twitterProvider.isLoggedIn();
          default:
            throw new Error(`isLoggedIn for ${options.provider} is not implemented`);
        }
      }
      async getAuthorizationCode(options) {
        switch (options.provider) {
          case "google":
            return this.googleProvider.getAuthorizationCode();
          case "apple":
            return this.appleProvider.getAuthorizationCode();
          case "facebook":
            return this.facebookProvider.getAuthorizationCode();
          case "twitter":
            return this.twitterProvider.getAuthorizationCode();
          default:
            throw new Error(`getAuthorizationCode for ${options.provider} is not implemented`);
        }
      }
      async refresh(options) {
        switch (options.provider) {
          case "google":
            return this.googleProvider.refresh();
          case "apple":
            return this.appleProvider.refresh();
          case "facebook":
            return this.facebookProvider.refresh(options.options);
          case "twitter":
            return this.twitterProvider.refresh();
          default:
            throw new Error(`Refresh for ${options.provider} is not implemented`);
        }
      }
      async providerSpecificCall(options) {
        throw new Error(`Provider specific call for ${options.call} is not implemented`);
      }
      async getPluginVersion() {
        return { version: "web" };
      }
    };
    SocialLoginWeb.OAUTH_STATE_KEY = "social_login_oauth_pending";
  }
});

// node_modules/@capgo/capacitor-social-login/dist/esm/index.js
init_dist();
var SocialLogin = registerPlugin("SocialLogin", {
  web: () => Promise.resolve().then(() => (init_web(), web_exports)).then((m) => new m.SocialLoginWeb())
});
export {
  SocialLogin
};
/*! Bundled license information:

@capacitor/core/dist/index.js:
  (*! Capacitor: https://capacitorjs.com/ - MIT License *)
*/
