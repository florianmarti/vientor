/**
 * Servicio centralizado de API
 * API_BASE apunta a Render (backend), no Netlify
 */
var __assign = (this && this.__assign) || function () {
    __assign = Object.assign || function(t) {
        for (var s, i = 1, n = arguments.length; i < n; i++) {
            s = arguments[i];
            for (var p in s) if (Object.prototype.hasOwnProperty.call(s, p))
                t[p] = s[p];
        }
        return t;
    };
    return __assign.apply(this, arguments);
};
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __generator = (this && this.__generator) || function (thisArg, body) {
    var _ = { label: 0, sent: function() { if (t[0] & 1) throw t[1]; return t[1]; }, trys: [], ops: [] }, f, y, t, g = Object.create((typeof Iterator === "function" ? Iterator : Object).prototype);
    return g.next = verb(0), g["throw"] = verb(1), g["return"] = verb(2), typeof Symbol === "function" && (g[Symbol.iterator] = function() { return this; }), g;
    function verb(n) { return function (v) { return step([n, v]); }; }
    function step(op) {
        if (f) throw new TypeError("Generator is already executing.");
        while (g && (g = 0, op[0] && (_ = 0)), _) try {
            if (f = 1, y && (t = op[0] & 2 ? y["return"] : op[0] ? y["throw"] || ((t = y["return"]) && t.call(y), 0) : y.next) && !(t = t.call(y, op[1])).done) return t;
            if (y = 0, t) op = [op[0] & 2, t.value];
            switch (op[0]) {
                case 0: case 1: t = op; break;
                case 4: _.label++; return { value: op[1], done: false };
                case 5: _.label++; y = op[1]; op = [0]; continue;
                case 7: op = _.ops.pop(); _.trys.pop(); continue;
                default:
                    if (!(t = _.trys, t = t.length > 0 && t[t.length - 1]) && (op[0] === 6 || op[0] === 2)) { _ = 0; continue; }
                    if (op[0] === 3 && (!t || (op[1] > t[0] && op[1] < t[3]))) { _.label = op[1]; break; }
                    if (op[0] === 6 && _.label < t[1]) { _.label = t[1]; t = op; break; }
                    if (t && _.label < t[2]) { _.label = t[2]; _.ops.push(op); break; }
                    if (t[2]) _.ops.pop();
                    _.trys.pop(); continue;
            }
            op = body.call(thisArg, _);
        } catch (e) { op = [6, e]; y = 0; } finally { f = t = 0; }
        if (op[0] & 5) throw op[1]; return { value: op[0] ? op[1] : void 0, done: true };
    }
};
var API_BASE = 'https://viento-recio-api.onrender.com';
/** Token guardado por AuthContext tras el login (clave 'auth_token'). */
function getAuthToken() {
    try {
        return localStorage.getItem('auth_token');
    }
    catch (_a) {
        return null;
    }
}
/** Header Authorization para los endpoints de roles/usuarios (Phase 6D). */
function authHeaders() {
    var token = getAuthToken();
    return token ? { Authorization: "Bearer ".concat(token) } : {};
}
export var api = {
    login: function (data) {
        return __awaiter(this, void 0, void 0, function () {
            var res, errorData;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, fetch("".concat(API_BASE, "/auth-login"), {
                            method: 'POST',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify(data),
                        })];
                    case 1:
                        res = _a.sent();
                        if (!!res.ok) return [3 /*break*/, 3];
                        return [4 /*yield*/, res.json().catch(function () { return ({}); })];
                    case 2:
                        errorData = _a.sent();
                        throw new Error((errorData === null || errorData === void 0 ? void 0 : errorData.error) || "HTTP ".concat(res.status));
                    case 3: return [2 /*return*/, res.json()];
                }
            });
        });
    },
    register: function (data) {
        return __awaiter(this, void 0, void 0, function () {
            var res, errorData;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, fetch("".concat(API_BASE, "/auth-register"), {
                            method: 'POST',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify(data),
                        })];
                    case 1:
                        res = _a.sent();
                        if (!!res.ok) return [3 /*break*/, 3];
                        return [4 /*yield*/, res.json().catch(function () { return ({}); })];
                    case 2:
                        errorData = _a.sent();
                        throw new Error((errorData === null || errorData === void 0 ? void 0 : errorData.error) || "HTTP ".concat(res.status));
                    case 3: return [2 /*return*/, res.json()];
                }
            });
        });
    },
    getMe: function (token) {
        return __awaiter(this, void 0, void 0, function () {
            var res;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, fetch("".concat(API_BASE, "/auth-me"), {
                            headers: { Authorization: "Bearer ".concat(token) },
                        })];
                    case 1:
                        res = _a.sent();
                        return [2 /*return*/, res.json()];
                }
            });
        });
    },
    logout: function (token) {
        return __awaiter(this, void 0, void 0, function () {
            var res;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, fetch("".concat(API_BASE, "/auth-logout"), {
                            method: 'POST',
                            headers: { Authorization: "Bearer ".concat(token) },
                        })];
                    case 1:
                        res = _a.sent();
                        return [2 /*return*/, res.json()];
                }
            });
        });
    },
    validateInvitation: function (code) {
        return __awaiter(this, void 0, void 0, function () {
            var res;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, fetch("".concat(API_BASE, "/invitations-validate?code=").concat(encodeURIComponent(code)))];
                    case 1:
                        res = _a.sent();
                        return [2 /*return*/, res.json()];
                }
            });
        });
    },
    getChurches: function (params) {
        return __awaiter(this, void 0, void 0, function () {
            var searchParams, url, res;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        searchParams = new URLSearchParams();
                        if (params === null || params === void 0 ? void 0 : params.city)
                            searchParams.append('city', params.city);
                        if (params === null || params === void 0 ? void 0 : params.limit)
                            searchParams.append('limit', params.limit.toString());
                        if (params === null || params === void 0 ? void 0 : params.offset)
                            searchParams.append('offset', params.offset.toString());
                        url = "".concat(API_BASE, "/churches").concat(searchParams.toString() ? '?' + searchParams.toString() : '');
                        return [4 /*yield*/, fetch(url)];
                    case 1:
                        res = _a.sent();
                        return [2 /*return*/, res.json()];
                }
            });
        });
    },
    getContent: function (params) {
        return __awaiter(this, void 0, void 0, function () {
            var searchParams, url, res;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        searchParams = new URLSearchParams();
                        if (params === null || params === void 0 ? void 0 : params.type)
                            searchParams.append('type', params.type);
                        if (params === null || params === void 0 ? void 0 : params.church_id)
                            searchParams.append('church_id', params.church_id.toString());
                        if (params === null || params === void 0 ? void 0 : params.city)
                            searchParams.append('city', params.city);
                        if (params === null || params === void 0 ? void 0 : params.limit)
                            searchParams.append('limit', params.limit.toString());
                        if (params === null || params === void 0 ? void 0 : params.offset)
                            searchParams.append('offset', params.offset.toString());
                        url = "".concat(API_BASE, "/content").concat(searchParams.toString() ? '?' + searchParams.toString() : '');
                        return [4 /*yield*/, fetch(url)];
                    case 1:
                        res = _a.sent();
                        return [2 /*return*/, res.json()];
                }
            });
        });
    },
    addLead: function (data) {
        return __awaiter(this, void 0, void 0, function () {
            var res;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, fetch("".concat(API_BASE, "/add-lead"), {
                            method: 'POST',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify(data),
                        })];
                    case 1:
                        res = _a.sent();
                        return [2 /*return*/, res.json()];
                }
            });
        });
    },
    likeContent: function (contentId) {
        return __awaiter(this, void 0, void 0, function () {
            var res;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, fetch("".concat(API_BASE, "/like-content"), {
                            method: 'POST',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify({ content_id: contentId }),
                        })];
                    case 1:
                        res = _a.sent();
                        return [2 /*return*/, res.json()];
                }
            });
        });
    },
    addComment: function (data) {
        return __awaiter(this, void 0, void 0, function () {
            var res;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, fetch("".concat(API_BASE, "/add-comment"), {
                            method: 'POST',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify(data),
                        })];
                    case 1:
                        res = _a.sent();
                        return [2 /*return*/, res.json()];
                }
            });
        });
    },
    createTestimonio: function (data) {
        return __awaiter(this, void 0, void 0, function () {
            var res;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, fetch("".concat(API_BASE, "/testimonios/create"), {
                            method: 'POST',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify(data),
                        })];
                    case 1:
                        res = _a.sent();
                        if (!res.ok)
                            throw new Error('Error creando testimonio');
                        return [2 /*return*/, res.json()];
                }
            });
        });
    },
    updateTestimonio: function (id, data) {
        return __awaiter(this, void 0, void 0, function () {
            var res;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, fetch("".concat(API_BASE, "/testimonios/").concat(id), {
                            method: 'PUT',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify(data),
                        })];
                    case 1:
                        res = _a.sent();
                        if (!res.ok)
                            throw new Error('Error actualizando testimonio');
                        return [2 /*return*/, res.json()];
                }
            });
        });
    },
    deleteTestimonio: function (id) {
        return __awaiter(this, void 0, void 0, function () {
            var res;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, fetch("".concat(API_BASE, "/testimonios/").concat(id), {
                            method: 'DELETE',
                        })];
                    case 1:
                        res = _a.sent();
                        if (!res.ok)
                            throw new Error('Error eliminando testimonio');
                        return [2 /*return*/, res.json()];
                }
            });
        });
    },
    getMyTestimonios: function (church_id) {
        return __awaiter(this, void 0, void 0, function () {
            var params, url, res;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        params = new URLSearchParams();
                        if (church_id)
                            params.append('church_id', church_id.toString());
                        url = "".concat(API_BASE, "/testimonios/mine").concat(params.toString() ? '?' + params.toString() : '');
                        return [4 /*yield*/, fetch(url)];
                    case 1:
                        res = _a.sent();
                        return [2 /*return*/, res.json()];
                }
            });
        });
    },
    getTestimonioStats: function (id) {
        return __awaiter(this, void 0, void 0, function () {
            var res;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, fetch("".concat(API_BASE, "/testimonios/").concat(id, "/stats"))];
                    case 1:
                        res = _a.sent();
                        return [2 /*return*/, res.json()];
                }
            });
        });
    },
    getLeads: function (params) {
        return __awaiter(this, void 0, void 0, function () {
            var searchParams, url, res;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        searchParams = new URLSearchParams();
                        if (params === null || params === void 0 ? void 0 : params.status)
                            searchParams.append('status', params.status);
                        if (params === null || params === void 0 ? void 0 : params.church_id)
                            searchParams.append('church_id', params.church_id.toString());
                        if (params === null || params === void 0 ? void 0 : params.date_from)
                            searchParams.append('date_from', params.date_from);
                        if (params === null || params === void 0 ? void 0 : params.date_to)
                            searchParams.append('date_to', params.date_to);
                        url = "".concat(API_BASE, "/leads").concat(searchParams.toString() ? '?' + searchParams.toString() : '');
                        return [4 /*yield*/, fetch(url)];
                    case 1:
                        res = _a.sent();
                        return [2 /*return*/, res.json()];
                }
            });
        });
    },
    updateLead: function (id, status) {
        return __awaiter(this, void 0, void 0, function () {
            var res;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, fetch("".concat(API_BASE, "/leads/").concat(id), {
                            method: 'PUT',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify({ status: status }),
                        })];
                    case 1:
                        res = _a.sent();
                        if (!res.ok)
                            throw new Error('Error actualizando lead');
                        return [2 /*return*/, res.json()];
                }
            });
        });
    },
    // --- Phase 6D: Roles dinámicos (todos con token, ver authHeaders) ---
    createRole: function (data) {
        return __awaiter(this, void 0, void 0, function () {
            var res;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, fetch("".concat(API_BASE, "/roles/create"), {
                            method: 'POST',
                            headers: __assign({ 'Content-Type': 'application/json' }, authHeaders()),
                            body: JSON.stringify(data),
                        })];
                    case 1:
                        res = _a.sent();
                        if (!res.ok)
                            throw new Error('Error creando rol');
                        return [2 /*return*/, res.json()];
                }
            });
        });
    },
    getRoles: function () {
        return __awaiter(this, void 0, void 0, function () {
            var res;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, fetch("".concat(API_BASE, "/roles"), {
                            headers: __assign({}, authHeaders()),
                        })];
                    case 1:
                        res = _a.sent();
                        return [2 /*return*/, res.json()];
                }
            });
        });
    },
    getRole: function (roleId) {
        return __awaiter(this, void 0, void 0, function () {
            var res;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, fetch("".concat(API_BASE, "/roles/").concat(roleId), {
                            headers: __assign({}, authHeaders()),
                        })];
                    case 1:
                        res = _a.sent();
                        return [2 /*return*/, res.json()];
                }
            });
        });
    },
    updateRole: function (roleId, data) {
        return __awaiter(this, void 0, void 0, function () {
            var res;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, fetch("".concat(API_BASE, "/roles/").concat(roleId), {
                            method: 'PUT',
                            headers: __assign({ 'Content-Type': 'application/json' }, authHeaders()),
                            body: JSON.stringify(data),
                        })];
                    case 1:
                        res = _a.sent();
                        if (!res.ok)
                            throw new Error('Error actualizando rol');
                        return [2 /*return*/, res.json()];
                }
            });
        });
    },
    deleteRole: function (roleId) {
        return __awaiter(this, void 0, void 0, function () {
            var res;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, fetch("".concat(API_BASE, "/roles/").concat(roleId), {
                            method: 'DELETE',
                            headers: __assign({}, authHeaders()),
                        })];
                    case 1:
                        res = _a.sent();
                        if (!res.ok)
                            throw new Error('Error eliminando rol');
                        return [2 /*return*/, res.json()];
                }
            });
        });
    },
    inviteUser: function (data) {
        return __awaiter(this, void 0, void 0, function () {
            var res;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, fetch("".concat(API_BASE, "/users/invite"), {
                            method: 'POST',
                            headers: __assign({ 'Content-Type': 'application/json' }, authHeaders()),
                            body: JSON.stringify(data),
                        })];
                    case 1:
                        res = _a.sent();
                        if (!res.ok)
                            throw new Error('Error enviando invitación');
                        return [2 /*return*/, res.json()];
                }
            });
        });
    },
    verifyInvitation: function (token) {
        return __awaiter(this, void 0, void 0, function () {
            var res;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, fetch("".concat(API_BASE, "/invitations/").concat(encodeURIComponent(token)))];
                    case 1:
                        res = _a.sent();
                        return [2 /*return*/, res.json()];
                }
            });
        });
    },
    acceptInvitation: function (token, data) {
        return __awaiter(this, void 0, void 0, function () {
            var res;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, fetch("".concat(API_BASE, "/invitations/").concat(encodeURIComponent(token), "/accept"), {
                            method: 'POST',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify(data),
                        })];
                    case 1:
                        res = _a.sent();
                        if (!res.ok)
                            throw new Error('Error aceptando invitación');
                        return [2 /*return*/, res.json()];
                }
            });
        });
    },
    updateUserRole: function (userId, roleId) {
        return __awaiter(this, void 0, void 0, function () {
            var res;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, fetch("".concat(API_BASE, "/users/").concat(userId, "/role"), {
                            method: 'PUT',
                            headers: __assign({ 'Content-Type': 'application/json' }, authHeaders()),
                            body: JSON.stringify({ role_id: roleId }),
                        })];
                    case 1:
                        res = _a.sent();
                        if (!res.ok)
                            throw new Error('Error cambiando rol');
                        return [2 /*return*/, res.json()];
                }
            });
        });
    },
    getChurchUsers: function (churchId) {
        return __awaiter(this, void 0, void 0, function () {
            var res;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, fetch("".concat(API_BASE, "/churches/").concat(churchId, "/users"), {
                            headers: __assign({}, authHeaders()),
                        })];
                    case 1:
                        res = _a.sent();
                        return [2 /*return*/, res.json()];
                }
            });
        });
    },
    removeUserFromChurch: function (userId) {
        return __awaiter(this, void 0, void 0, function () {
            var res;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, fetch("".concat(API_BASE, "/users/").concat(userId, "/role"), {
                            method: 'DELETE',
                            headers: __assign({}, authHeaders()),
                        })];
                    case 1:
                        res = _a.sent();
                        if (!res.ok)
                            throw new Error('Error removiendo usuario');
                        return [2 /*return*/, res.json()];
                }
            });
        });
    },
    getPermissions: function () {
        return __awaiter(this, void 0, void 0, function () {
            var res;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, fetch("".concat(API_BASE, "/permissions"), {
                            headers: __assign({}, authHeaders()),
                        })];
                    case 1:
                        res = _a.sent();
                        return [2 /*return*/, res.json()];
                }
            });
        });
    },
    getMyPermissions: function () {
        return __awaiter(this, void 0, void 0, function () {
            var res;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, fetch("".concat(API_BASE, "/users/me/permissions"), {
                            headers: __assign({}, authHeaders()),
                        })];
                    case 1:
                        res = _a.sent();
                        return [2 /*return*/, res.json()];
                }
            });
        });
    },
};
