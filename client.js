/** DSH conversation extensions. Draft quotes are the source of truth for response annotations. */
window.__ModuleLoader__.load({
  id: 'dsh-chat-extras',
  factory(require) {
    const React = require('react')
    const h = React.createElement
    const NS = 'chatExtras'
    const zh = {
      sideInstalling: '正在安装「侧栏对话」，请稍后重试。',
      sideRestart: '请重启 DSH 以加载「侧栏对话」。',
      sideDisabled: '请在插件中启用「侧栏对话」。',
      sideMissing: '请在插件中安装或启用官方「侧栏对话」。',
      sideFailed: '「侧栏对话」安装失败，请检查网络后重启 DSH。',
      checking:'正在核对提交结果…',verify:'核对',notSeen:'未查到提交记录，原对话未变。',older:'更早一版',newer:'更新一版',backToEdit:'返回',showAll:'显示全部',unknownResult:'未收到提交结果，请先核对会话。',
      undo:'撤销',deleted:'已移除注释',changed:'草稿已变化，未覆盖新内容',reselect:'重新划选',selectAgain:'请在原会话划选新的文字',useSelection:'替换选文',returnTo:'返回刚才的位置',
      resolve:'标为已解决',reopen:'重新打开',remaining:'仅未解决',continueNotes:'未解决项带入草稿',added:'已加入草稿',allDone:'本组已全部解决',more:'更多',expand:'展开',collapse:'收起',
      plain:'插入主聊正文',asQuote:'引用到主聊',history:'编辑历史',loadThread:'同时引用后续对话',user:'用户',assistant:'助手',invalidRange:'请划选这条消息之前的原文',loadVersion:'载入此版本',current:'当前版本',prior:'历史版本',preview:'查看当时的对话',affected:'将替换后续 {n} 轮',draft:'继续编辑',restored:'已载入，确认发送后生效',noRevert:'载入后仍需确认发送，不撤销文件操作',failedTurn:'上次回复未完成，可在编辑历史中找回原提问',offlineIndex:'定位暂存本机，未能写入插件索引',
      ask: '在侧边聊天中提问',
      failed: '创建侧边对话失败',
      annotate: '添加到对话', selected: '所选文本：', comment: '用户评论：', save: '添加到草稿',
      busy: '暂时不能修改草稿，请稍后重试。', editNote: '编辑评论', manage: '管理注释', locate:'定位原文',notFound:'请先加载对应的原文，再点选文定位。',oneNote:'条注释', manyNotes:'条注释',
      editMessage: '编辑消息', resend: '重发', cutHint: '发送后将替换后续对话', editFailed: '未能重发，请检查会话后重试。',
      attach:'添加图片或文件', restartForFiles:'请完全退出并重开 DSH 后再添加附件。', uploading:'上传中', uploadFailed:'上传失败，请重试或移除附件。', directory:'请选择文件，不支持添加文件夹。', fileUnavailable:'无法读取文件，请从本机选择。', imageModel:'当前模型不支持图片，请移除图片或切换模型。',
      image:'图片', quote:'引用', body:'输入消息…', cannotEdit: '仅能编辑当前会话中独立开轮且格式受支持的提问。',
      newSide: '新建侧边聊天', newSideDesc: '用空白侧聊替换当前标签，旧会话保留', addSide: '添加到当前侧聊',
      mainNotes:'主聊注释', sideNotes:'侧聊注释', clearGroup:'全部移除', fromSide: '来自侧聊', fromMain: '主对话', noMain: '主对话不可用，请返回原主对话后再试。',
      editingBusy: '此会话正在运行、已暂停或有待处理消息，请稍后重试。', stale: '会话已更新，请关闭后重新选择消息。',
      editHint: '在当前会话重发。此条及后续对话将从聊天和模型上下文中移除，保留原始记录，不回退文件。',
      applyNote:'保存评论', stageNote:'应用到原消息', sendLater:'仅修改评论，需在原消息确认发送',
      commentPlaceholder: '添加可选评论…',
      cancel: '取消',
      addBack: '加回主对话',
      rewind: '撤回对话',
      rewindDesc: '回退对话到某条消息之前',
      rewindTitle: '撤回对话到…',
      rewindEmpty: '当前没有可撤回的消息',
      rewindDone: '已撤回',
      remove: '删除',
      removeAll: '全部移除',
      sessions: '会话浏览器',
      sessionsDesc: '在侧边栏浏览并打开任意会话',
      sessionsTitle: '会话',
      sessionsEmpty: '还没有会话',
      sessionPin: '固定',
      sessionUnpin: '取消固定',
      sessionPinned: '已固定',
    }
    const en = {
      sideInstalling: 'Installing Side Chat. Try again shortly.',
      sideRestart: 'Restart DSH to load Side Chat.',
      sideDisabled: 'Enable Side Chat in Plugins.',
      sideMissing: 'Install or enable the official Side Chat plugin.',
      sideFailed: 'Side Chat setup failed. Check your connection and restart DSH.',
      checking:'Checking submission…',verify:'Check',notSeen:'No submission found. Conversation unchanged.',older:'Earlier version',newer:'Later version',backToEdit:'Back',showAll:'Show all',unknownResult:'No receipt. Check the conversation before retrying.',
      undo:'Undo',deleted:'Annotations removed',changed:'Draft changed; kept your newer edits',reselect:'Reselect',selectAgain:'Select replacement text in the original chat',useSelection:'Replace selection',returnTo:'Return to reading position',
      resolve:'Resolve',reopen:'Reopen',remaining:'Open only',continueNotes:'Add open to draft',added:'Added to draft',allDone:'All resolved',more:'More',expand:'Expand',collapse:'Collapse',
      plain:'Insert text in main',asQuote:'Quote in main',history:'Edit history',loadThread:'Include later exchanges as a quote',user:'User',assistant:'Assistant',invalidRange:'Select an earlier passage',loadVersion:'Load version',current:'Current',prior:'Earlier',preview:'View prior chat',affected:'Replaces {n} later turns',draft:'Resume edit',restored:'Loaded for review. Send to apply.',noRevert:'Review before sending. File actions are not reversed.',failedTurn:'Reply interrupted. Recover the earlier prompt in edit history.',offlineIndex:'Position saved locally only',
      ask: 'Ask in side chat',
      failed: 'Could not open the side chat',
      annotate: 'Add to chat', selected: 'Selected text:', comment: 'Your comment:', save: 'Add to draft',
      busy: 'The draft is unavailable. Please try again.', editNote: 'Edit comment', manage: 'Manage annotations', locate:'Show in chat',notFound:'Load the original message, then select the text again.',oneNote:'annotation', manyNotes:'annotations',
      editMessage: 'Edit message', resend: 'Resend', cutHint: 'Replaces subsequent turns', editFailed: 'Could not resend. Check your chat and retry.',
      attach:'Add images or files', restartForFiles:'Restart DSH before adding attachments.', uploading:'Uploading', uploadFailed:'Upload failed. Retry or remove the attachment.', directory:'Choose files, not a folder.', fileUnavailable:'File unavailable. Choose a local file.', imageModel:'This model does not support images. Remove them or change models.',
      image:'Image', quote:'Quote', body:'Message…', cannotEdit: 'Only supported prompts starting a turn in this chat can be edited.',
      newSide:'New side chat', newSideDesc:'Replace the side tab with a blank chat and keep the old session', addSide:'Add to this side chat',
      mainNotes:'Main', sideNotes:'Side', clearGroup:'Clear group', fromSide:'From side chat', fromMain:'Main chat', noMain:'Return to the original main chat and try again.',
      editingBusy:'Finish or resume the current turn and clear the queue first.', stale:'Chat changed. Reopen the message to edit it.',
      editHint: 'Resend in this chat. This and later turns leave the chat and model context. The event log and files are retained.',
      applyNote:'Save comment', stageNote:'Apply to message', sendLater:'Review and send from the original message',
      commentPlaceholder: 'Add an optional comment…',
      cancel: 'Cancel',
      addBack: 'Add back to main chat',
      rewind: 'Rewind',
      rewindDesc: 'Roll the conversation back to before a message',
      rewindTitle: 'Rewind conversation to…',
      rewindEmpty: 'No messages to rewind to',
      rewindDone: 'Rewound',
      remove: 'Remove',
      removeAll: 'Remove all',
      sessions: 'Sessions',
      sessionsDesc: 'Browse and open any session from the sidebar',
      sessionsTitle: 'Sessions',
      sessionsEmpty: 'No sessions yet',
      sessionPin: 'Pin',
      sessionUnpin: 'Unpin',
      sessionPinned: 'Pinned',
    }

    /** The resource address the official sidechat plugin uses for a child session. */
    const sidechatAddress = id => 'dsh-resource://sidechat/session/' + encodeURIComponent(id)

    return {
      name: 'chat-extras',
      inject: ['slots', 'locale', 'fileUpload', 'sessions', 'uiConversation', 'conversation', 'sidebarRight', 'sidebarRightTabs', 'commandUi', 'uiWorkspace', 'workspaces'],
      apply(ctx) {
        ctx.effect(() => ctx.locale.register(NS, { zh, en }), 'chat-extras: dictionaries')

        // ── /rewind ──────────────────────────────────────────────────────
        let rewindState = null
        const rewindSubs = new Set()
        const setRewind = value => {
          rewindState = value
          for (const fn of rewindSubs) fn()
        }
        const rewindStore = {
          subscribe: fn => { rewindSubs.add(fn); return () => rewindSubs.delete(fn) },
          getSnapshot: () => rewindState,
        }

        async function openRewind(sessionId) {
          try {
            const response = await fetch('/chat-extras/api/candidates?sessionId=' + encodeURIComponent(sessionId))
            const data = await response.json()
            if (!data.ok) throw new Error(data.error || 'candidates failed')
            setRewind({ sessionId, candidates: data.candidates })
          } catch (error) {
            console.warn('[dsh-chat-extras] rewind candidates failed', error)
          }
        }

        async function doRewind(sessionId, seq, text) {
          try {
            const response = await fetch('/chat-extras/api/rewind', {
              method: 'POST', headers: { 'content-type': 'application/json' },
              body: JSON.stringify({ sessionId, seq }),
            })
            const data = await response.json()
            if (!data.ok) throw new Error(data.error || 'rewind failed')
            // Claude Code's textForResubmit: put the rewound prompt back into
            // the composer so it can be edited and re-sent.
            try {
              if (typeof text === 'string' && text !== '') {
                const actx = ctx.sessions.scope(sessionId)
                if (actx !== undefined) {
                  const input = ctx.get('conversation').input.for(actx)
                  input.setDraft(text)
                  input.focus()
                }
              }
            } catch (error) { console.warn('[dsh-chat-extras] rewind: setDraft failed', error) }
            setRewind(null)
          } catch (error) {
            console.warn('[dsh-chat-extras] rewind failed', error)
          }
        }

        function RewindPicker(props) {
          const state = React.useSyncExternalStore(rewindStore.subscribe, rewindStore.getSnapshot)
          if (state === null) return null
          const { candidates } = state
          if (state.picked !== undefined) {
            return h('div', {
              'data-chat-extras-rewind': '',
              style: { position: 'fixed', inset: 0, zIndex: 2147483000, background: 'rgba(0,0,0,0.35)', display: 'flex', alignItems: 'center', justifyContent: 'center' },
              onClick: event => { if (event.target === event.currentTarget) setRewind({ ...state, picked: undefined }) },
              onKeyDown: event => { if (event.key === 'Escape') setRewind({ ...state, picked: undefined }) },
            }, h('div', { style: { width: '520px', background: 'var(--dsw-alias-bg-layer-2)', color: 'var(--dsw-alias-label-primary)', borderRadius: '12px', padding: '12px', boxShadow: 'var(--dsw-shadow-lv3)' } }, [
              h('div', { key: 't', style: { fontWeight: '600', marginBottom: '8px' } }, '确认要回退到这条消息之前吗？'),
              h('div', { key: 'q', style: { whiteSpace: 'pre-wrap', maxHeight: '40vh', overflow: 'auto', opacity: 0.85, padding: '8px', borderRadius: '8px', background: 'var(--dsw-alias-interactive-bg-hover)' } }, state.picked.title),
              h('div', { key: 'w', style: { opacity: 0.6, fontSize: '11px', margin: '8px 0' } }, '撤回会截断对话、把原文放回输入框，并把 agent 改过的文件恢复到当时（仅 2MiB 内、经文件工具改的；bash 改动不算）。'),
              h('div', { key: 'b', style: { display: 'flex', gap: '8px', justifyContent: 'flex-end' } }, [
                h('button', { key: 'c', type: 'button', onClick: () => setRewind({ ...state, picked: undefined }) }, '返回'),
                h('button', { key: 'ok', type: 'button', 'data-chat-extras-rewind-confirm': '', onClick: () => doRewind(state.sessionId, state.picked.seq, state.picked.text) }, '撤回并编辑'),
              ]),
            ]))
          }
          return h('div', {
            'data-chat-extras-rewind': '',
            style: { position: 'fixed', inset: 0, zIndex: 2147483000, background: 'rgba(0,0,0,0.35)', display: 'flex', alignItems: 'center', justifyContent: 'center' },
            onClick: event => { if (event.target === event.currentTarget) setRewind(null) },
            onKeyDown: event => { if (event.key === 'Escape') setRewind(null) },
          }, h('div', {
            style: { width: '520px', maxHeight: '70vh', overflow: 'auto', background: 'var(--dsw-alias-bg-layer-2)', color: 'var(--dsw-alias-label-primary)', borderRadius: '12px', padding: '12px', boxShadow: 'var(--dsw-shadow-lv3)' },
          }, [
            h('div', { key: 'title', style: { fontWeight: '600', marginBottom: '8px' } }, props.t('rewindTitle')),
            candidates.length === 0 ? h('div', { key: 'empty' }, props.t('rewindEmpty')) : null,
            ...candidates.map(c => h('button', {
              key: c.seq, type: 'button', 'data-chat-extras-rewind-item': String(c.seq),
              onClick: () => setRewind({ ...state, picked: c }),
              style: { display: 'block', width: '100%', textAlign: 'left', padding: '8px', marginBottom: '4px', borderRadius: '8px', border: 'none', background: 'var(--dsw-alias-interactive-bg-hover)', color: 'inherit', cursor: 'pointer', fontFamily: 'var(--dsw-font-family)', fontSize: 'var(--dsw-font-xs-13)' },
            }, [h('div', { key: 't', style: { fontWeight: '500' } }, c.title), h('div', { key: 'x', style: { opacity: 0.6, fontSize: '11px' } }, '#' + c.seq)]))
          ]))
        }
        // Keep the full quote in the DSH draft. The dock, editor and marks are views
        // of that draft, never a second list to synchronize after send/undo/delete.
        const { createPortal } = require('react-dom')
        // A host may expose the web primitives via the client or package entry.
        // Resolve each optional component independently; core chat never waits for it.
        function optionalUI(name) {
          try { return require(name) || {} }
          catch (err) {
            if(err?.code!=='MODULE_NOT_FOUND' && !String(err?.message).includes('missed the module table'))
              console.warn('[chat-extras] optional UI not available:',name)
            return {}
          }
        }
        const primitives=optionalUI('@deepseek-ai/dsh-client-ui-primitives/client')
        const nativeToast=primitives.Toast??optionalUI('@deepseek-ai/dsh-client-ui-primitives').Toast
        const lineIcon = path => ({size}) => h('svg',{
          width:size,height:size,viewBox:'0 0 24 24',fill:'none',stroke:'currentColor',
          strokeWidth:1.7,strokeLinecap:'round',strokeLinejoin:'round','aria-hidden':true
        },h('path',{d:path}))
        const {
          Tooltip = ({children,label,disabled}) => disabled ? children : React.cloneElement(children,{title:label}),
          IconCheckOutlineMedium = lineIcon('M4 12l5 5L20 6'),
          IconNewChatOutlineRegular = lineIcon('M5 3h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H8l-5 3V5a2 2 0 0 1 2-2ZM8 11h8m-4-4v8'),
          IconPaperclipOutlineRegular = lineIcon('M7 12v5a5 5 0 0 0 10 0V6a3 3 0 0 0-6 0v11a1 1 0 0 0 2 0V8'),
          FileTypeIcon = lineIcon('M5 2h9l5 5v15H5ZM14 2v6h5'),
          fileExtension = name => name.match(/\.([^.]+)$/)?.[1] || '',
          fileSizeText = bytes => Number.isFinite(bytes) ? bytes + ' B' : ''
        } = primitives
        // Lucide 0.468.0, ISC. See docs/LUCIDE-LICENSE.txt.
        const icons = {"pencil":[["path",{"d":"M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z","key":"1a8usu"}],["path",{"d":"m15 5 4 4","key":"1mk7zo"}]],"arrow-up":[["path",{"d":"m5 12 7-7 7 7","key":"hav0vg"}],["path",{"d":"M12 19V5","key":"x0mq9r"}]],"trash-2":[["path",{"d":"M3 6h18","key":"d0wm0j"}],["path",{"d":"M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6","key":"4alrt4"}],["path",{"d":"M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2","key":"v07s0e"}],["line",{"x1":"10","x2":"10","y1":"11","y2":"17","key":"1uufr5"}],["line",{"x1":"14","x2":"14","y1":"11","y2":"17","key":"xtxkd"}]],"ellipsis":[["circle",{"cx":"12","cy":"12","r":"1","key":"41hilf"}],["circle",{"cx":"19","cy":"12","r":"1","key":"1wjl8i"}],["circle",{"cx":"5","cy":"12","r":"1","key":"1pcz8c"}]],"message-square-text":[["path",{"d":"M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z","key":"1lielz"}],["path",{"d":"M13 8H7","key":"14i4kc"}],["path",{"d":"M17 12H7","key":"16if0g"}]],"x":[["path",{"d":"M18 6 6 18","key":"1bl5f8"}],["path",{"d":"m6 6 12 12","key":"d8bk6v"}]]}
        function icon(name, size = 15) {
          return h('svg', { width: size, height: size, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.7, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true },
            icons[name].map(([tag, attrs]) => h(tag, attrs)))
        }
        const inputFor = id => {
          const scope = ctx.sessions.scope(id)
          return scope && ctx.get('conversation').input.for(scope)
        }
        const bodyPortal = el => createPortal(el, document.body)
        const clamp = (x, low, high) => Math.max(low, Math.min(x, high))
        const rootFor = id => [...document.querySelectorAll(`[data-conversation-content][data-conversation-session="${CSS.escape(id)}"]`)]
          .find(el => el.getClientRects().length && !el.closest('[inert],[hidden]'))
        const noteMeta = q => /^注释 · ([a-f0-9-]+)(?: · (back|side|main|forward) · ([^\s]+))?$/.exec(q.summary?.detail || '')
        const markId = q => noteMeta(q)?.[1]
        const format = text => text.split('\n').map(line => '> ' + line).join('\n')
        const noteText = (text, comment, route) => (route === 'back' ? '来自侧聊 · 所选文本：' : route === 'forward' ? '来自主聊 · 所选文本：' : '所选文本：') + text + (comment ? '\n用户评论：' + comment : '')
        // v0.3.0 put one bare native quote at the start of a new side draft.
        // Adapt its display only. Do not rewrite saved drafts on mount or reload.
        function noteDraft(input, sessionId, embedded) {
          const draft = input?.draftSnapshot
          const first = draft?.quotes?.[0]
          if (!embedded || !first || first.offset !== 0 || first.summary != null || !first.text?.trim() ||
              !ctx.sessions.binding(sessionId)?.session.getSnapshot().blank) return draft
          const summary = { body:first.text, label:'', title:'所选文本：', detail:`注释 · 0 · side · ${sessionId}` }
          return {...draft, quotes:[{...first,summary}, ...draft.quotes.slice(1)]}
        }
        function notes(draft) {
          return (draft?.quotes || []).filter(markId).map((q, i) => ({
            id: markId(q), n: i + 1, text: q.summary.body, comment: q.summary.label,
            route: noteMeta(q)?.[2] || 'main', sourceId: noteMeta(q)?.[3],
          }))
        }
        // DSH 0.3.0-rc.4 exposes its semantic snapshot on the session input shell.
        // Refuse mutations when the host cannot preserve structured references.
        function changeNotes(input, id, comment, sessionId, replacement) {
          const draft = noteDraft(input, sessionId, isSide(rootFor(sessionId)))
          if (!draft || input.state.getSnapshot().phase !== 'plain' || !Array.isArray(draft.references)) return false
          let text = '', cursor = 0, changed = false
          const quotes = [], references = []
          const refs = new Set(draft.references)
          const spans = [...draft.references, ...(draft.quotes || [])].sort((a,b) => a.offset - b.offset)
          for (const span of spans) {
            if (span.offset < cursor) return false
            text += draft.text.slice(cursor, span.offset)
            const offset = text.length
            cursor = span.offset + span.length
            const value = draft.text.slice(span.offset, cursor)
            const key = markId(span)
            if (key && (id instanceof Set ? id.has(key) : key===id)) {
              if (value !== format(span.text)) return false
              changed = true
              if (comment === undefined) {
                if (draft.text[cursor] === ' ') cursor++
                continue
              }
              const body=replacement?.text ?? span.summary.body
              const raw = noteText(body, comment, noteMeta(span)?.[2])
              const encoded = format(raw)
              quotes.push({ ...span, offset, length: encoded.length, text: raw, summary: { ...span.summary, body, label: comment } })
              text += encoded
            } else {
              const group = refs.has(span) ? references : quotes
              group.push({ ...span, offset })
              text += value
            }
          }
          if (!changed) return false
          input.setDraft({ ...draft, text: text + draft.text.slice(cursor), references, quotes })
          if(replacement) remember(id,replacement.anchor,sessionId)
          return true
        }
        // Store only stable node identity and offsets. No transcript copies in storage.
        // New entries are memory-only after host acknowledgement. Batch reads
        // as an old conversation mounts and serialize changes per key.
        const positions=new Map(), queued=new Map(), writes=new Map(), hydrated=new Set()
        const owners=new Map(),retiring=new Map()
        let indexWarned=false
        function fingerprint(s) {
          let hash=0
          for(let i=0;i<s.length;i++) hash=(Math.imul(31,hash)+s.charCodeAt(i))>>>0
          return hash
        }
        function cachePosition(key,value) {
          positions.set(key,value)
        }
        async function indexRequest(body) {
          const response=await fetch('/chat-extras/api/positions',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(body),keepalive:!!body.key && JSON.stringify(body).length<12000 && writes.size<4})
          if(!response.ok) throw Error('position index unavailable')
          return response.json()
        }
        function clearLocal(key) {
          for(const area of ['localStorage','sessionStorage']){
            try{window[area].removeItem(key)}catch{}
          }
        }
        function persist(key,value) {
          const owner=owners.get(key)
          hydrated.add(key)
          const job=(writes.get(key)||Promise.resolve()).then(()=>indexRequest({key,value,owner})).then(()=>{
            if(positions.get(key)===value)clearLocal(key)
            return true
          }).catch(()=>{
            if(positions.get(key)===value)try{localStorage.setItem(key,JSON.stringify(value))}catch{}
            hydrated.delete(key)
            if(!indexWarned) {indexWarned=true;if(!flash) announce({label:document.documentElement.lang.startsWith('en')?en.offlineIndex:zh.offlineIndex})}
          }).finally(()=>{if(writes.get(key)===job) writes.delete(key)})
          writes.set(key,job)
          return job
        }
        function hydrate(keys,owner) {
          return Promise.all(keys.map(key=>{
            if(owner)owners.set(key,owner)
            if(hydrated.has(key)) return
            if(!queued.size) queueMicrotask(readBatch)
            return new Promise(done=>{
              if(!queued.has(key)) queued.set(key,[])
              queued.get(key).push(done)
            })
          }))
        }
        async function readBatch() {
          const batch=new Map([...queued].slice(0,128)), keys=[...batch.keys()]
          keys.forEach(k=>queued.delete(k))
          if(queued.size) queueMicrotask(readBatch)
          try {
            const {values}=await indexRequest({keys,owners:keys.map(k=>owners.get(k))})
            values.forEach((v,i)=>{
              const key=keys[i]
              if(hydrated.has(key) || writes.has(key)) return
              hydrated.add(key)
              const local=readPosition(key)
              if(v!=null) cachePosition(key,v)
              // Missing server entries may have been collected. Never republish
              // a stale browser copy. Legacy browser-only anchors remain readable.
              else if(local!=null) positions.set(key,local)
            })
          } catch {} finally {for(const list of batch.values()) list.forEach(done=>done())}
        }

        function storePosition(key,value,owner) {
          if(owner)owners.set(key,owner)
          clearTimeout(retiring.get(key));retiring.delete(key)
          cachePosition(key,value)
          return persist(key,value)
        }
        function retireDraft(owner,id) {
          const key='dsh.note.'+id, value=readPosition(key)
          if(!value||owners.get(key)!==owner)return
          clearTimeout(retiring.get(key))
          const timer=setTimeout(async()=>{
            retiring.delete(key)
            await writes.get(key)
            const unused=()=>{
              const input=inputFor(owner)
              return input?.draftSnapshot && input.state.getSnapshot().phase==='plain'
                && !notes(input.draftSnapshot).some(r=>r.id===id) && positions.get(key)===value
            }
            try{
              if(!unused())return
              const result=await indexRequest({key,owner,value,retire:true})
              if(!result.dropped)return
              if(!unused()){
                if(positions.get(key)===value)await persist(key,value)
                return
              }
              clearLocal(key);positions.delete(key);owners.delete(key);hydrated.delete(key)
            }catch{} // Missing draft state is not evidence of deletion.
          },10000)
          retiring.set(key,timer)
        }
        ctx.effect(()=>()=>{retiring.forEach(clearTimeout);retiring.clear()},'chat-extras: release position timers')
        function readPosition(key) {
          if(positions.has(key)) return positions.get(key)
          for(const area of ['localStorage','sessionStorage']) {
            try {
              const saved=JSON.parse(window[area].getItem(key))
              if(saved!=null) {positions.set(key,saved);return saved}
            } catch {}
          }
          return null
        }
        function remember(id,anchor,owner) {
          if(!anchor || !id || id==='0') return
          storePosition('dsh.note.'+id,anchor,owner)
        }
        function anchorOf(id) {
          if(!id || id==='0') return null
          return readPosition('dsh.note.'+id)
        }
        function capture() {
          const selection = window.getSelection()
          if (!selection?.rangeCount || selection.isCollapsed) return null
          const range = selection.getRangeAt(0).cloneRange()
          const start = range.startContainer
          const source = (start.nodeType === 1 ? start : start.parentElement)?.closest('[data-text-interaction-source]')
          const node = source?.closest('[data-chat-node-key]')
          if (!node) return null
          const prefix = document.createRange()
          prefix.selectNodeContents(source)
          prefix.setEnd(start, range.startOffset)
          const from = prefix.toString().length
          const selected=range.toString().trim(), value=source.textContent
          let occurrence=0
          if(selected) for(let i=value.indexOf(selected);i>=0 && i<from;i=value.indexOf(selected,i+1)) occurrence++
          const turn=Number(node.dataset.chatTurn)
          const sessionId=node.closest('[data-conversation-content]')?.dataset.conversationSession
          const startEvent=ctx.sessions.binding(sessionId)?.eventSource?.getSnapshot().entries.find(e=>e.event.type==='turn/start'&&e.event.data.turn===turn)?.event
          return { ...(turn?{turn}:{}),...(startEvent?{seq:Number(startEvent.seq)}:{}),
            before:fingerprint(value.slice(Math.max(0,from-24),from)),after:fingerprint(value.slice(from+range.toString().length,from+range.toString().length+24)),
            occurrence,key: node.dataset.chatNodeKey, part: node.dataset.chatGroupPart, index: [...node.querySelectorAll('[data-text-interaction-source]')].indexOf(source), from, to: from + range.toString().length }
        }
        function locate(root, anchor, text) {
          if (!root || !anchor) return null
          const node = [...root.querySelectorAll(`[data-chat-node-key="${CSS.escape(anchor.key)}"]`)].find(el => el.dataset.chatGroupPart === anchor.part)
          const source = node?.querySelectorAll('[data-text-interaction-source]')[anchor.index]
          if (!source || !source.getClientRects().length) return null
          return rangeAt(source,anchor.from,anchor.to,text)
        }
        function rangeAt(source,from,to,text) {
          const walker = document.createTreeWalker(source, NodeFilter.SHOW_TEXT)
          const range = document.createRange()
          let offset = 0, started = false, item
          while ((item = walker.nextNode())) {
            const end = offset + item.length
            if (!started && from < end) {
              range.setStart(item, from - offset)
              started = true
            }
            if (started && to <= end) {
              range.setEnd(item, to - offset)
              // Never fall back to the first occurrence of a repeated sentence.
              const clean = s => s.replace(/\s/g, '')
              return clean(range.toString()) === clean(text) ? range : null
            }
            offset = end
          }
          return null
        }
        function bounds(root) {
          if (!root) return { left: 0, right: innerWidth, top: 0, bottom: innerHeight }
          const box = (root.querySelector('[data-conversation-scroll]') || root).getBoundingClientRect()
          const composer = root.querySelector('[data-composer-card]')?.getBoundingClientRect()
          return { left: Math.max(0, box.left), right: Math.min(innerWidth, box.right), top: Math.max(0, box.top), bottom: Math.min(innerHeight, box.bottom, composer?.top || Infinity) }
        }
        function watchLayout(root, callback, invalidate) {
          let frame = 0
          const tick = () => { if (!frame) frame = requestAnimationFrame(() => { frame = 0; callback() }) }
          const resize = new ResizeObserver(tick)
          const mutations = new MutationObserver(changes=>{invalidate?.(changes);tick()})
          if (root) {
            resize.observe(root)
            for (const el of root.querySelectorAll('[data-composer-card],[data-chat-following-tail],[data-conversation-scroll]')) resize.observe(el)
            mutations.observe(root, { childList: true, subtree: true, characterData: true })
          }
          window.addEventListener('scroll', tick, true)
          window.addEventListener('resize', tick)
          callback()
          return () => {
            resize.disconnect(); mutations.disconnect(); cancelAnimationFrame(frame)
            window.removeEventListener('scroll', tick, true); window.removeEventListener('resize', tick)
          }
        }
        function outside(ref, close, trigger) {
          const down = e => {
            if(ref.current?.hasAttribute('data-sent') && e.target.closest?.('.ce-mark[data-mode=sent]')) return
            if (!ref.current?.contains(e.target) && !trigger?.current?.contains(e.target)) close()
          }
          const esc = e => { if (e.key === 'Escape' && !e.isComposing) { e.preventDefault(); e.stopPropagation(); close() } }
          document.addEventListener('pointerdown', down, true)
          document.addEventListener('keydown', esc, true)
          return () => { document.removeEventListener('pointerdown', down, true); document.removeEventListener('keydown', esc, true) }
        }
        const highlightSets = new Map()
        function highlight(owner, ranges, back=false) {
          if (!window.CSS?.highlights || !window.Highlight) return
          if (ranges.length) highlightSets.set(owner, {ranges,back})
          else highlightSets.delete(owner)
          for (const [name, isBack] of [['dsh-chat-notes',false],['dsh-return-notes',true]]) {
            const values=[...highlightSets.values()].filter(v=>v.back===isBack).flatMap(v=>v.ranges)
            if(values.length) CSS.highlights.set(name,new Highlight(...values))
            else CSS.highlights.delete(name)
          }
        }
        let pending = null
        const subs = new Set()
        function show(value) { pending = value; for (const fn of subs) fn() }
        const subscribe = fn => { subs.add(fn); return () => subs.delete(fn) }
        const snapshot = () => pending
        function AnnotationComposer({ t }) {
          const state = React.useSyncExternalStore(subscribe, snapshot)
          return h(React.Fragment,null,h(MarkerLayer,{t,editing:!!state}),h(Flash,{t}),state && bodyPortal(h(CommentBox,{key:state.id,state,t})))
        }
        function putNote(input, state, body, t,owner=state.sessionId) {
          if (!input?.draftSnapshot || input.state.getSnapshot().phase !== 'plain') return false
          if (state.editing) return changeNotes(input, state.id, body, state.sessionId)
          const raw = noteText(state.text, body, state.route)
          const summary = {
            label: body, title: t('selected'), body: state.text,
            detail: `注释 · ${state.id} · ${state.route} · ${state.sourceId || state.sessionId}`,
          }
          const draft = input.draftSnapshot
          const rememberAccepted=()=>{if(state.anchor)remember(state.id,{...state.anchor,sourceId:state.sourceId||state.sessionId},owner)}
          // A retained caret may be in the middle of text or before an older
          // quote. Append after the whole draft to preserve text and numbering.
          if (state.route === 'forward' && draft.text.length) {
            if (draft.command || !input.canInsertReferences()) return false
            const encoded = format(raw)
            const quote = {offset:draft.text.length,length:encoded.length,text:raw,summary}
            input.setDraft({...draft,text:draft.text + encoded + ' ',quotes:[...(draft.quotes || []),quote]})
            rememberAccepted()
            return true
          }
          const accepted=input.insertQuote(raw,summary)
          if(accepted)rememberAccepted()
          return accepted
        }
        const crossesPanes = route => route === 'forward' || route === 'back'
        function CommentBox({ state, t }) {
          const [comment, setComment] = React.useState(state.comment || '')
          const [saving, setSaving] = React.useState(false)
          const savingRef = React.useRef(false)
          const [error, setError] = React.useState('')
          const box = React.useRef(null), field = React.useRef(null)
          React.useLayoutEffect(() => {
            const origin = rootFor(state.sourceId || state.sessionId)
            const root = origin?.getClientRects().length && (state.route !== 'back' || isSide(origin)) ? origin : rootFor(state.sessionId)
            const owner = Symbol()
            const place = () => {
              if (!root?.isConnected || !root.getClientRects().length) { if (pending===state) show(null); return }
              const range = root === origin ? (state.sourceRange || locate(root, state.anchor, state.text)) : null
              highlight(owner,range ? [range] : [],sideOrigin(state))
              const rect = range?.getBoundingClientRect() || state.rect
              const area = bounds(root)
              const el = box.current
              el.style.width = Math.max(1, Math.min(296, area.right - area.left - 16)) + 'px'
              const x = (rect.left + rect.right - el.offsetWidth) / 2
              const above = rect.top - el.offsetHeight - (state.commit ? markSize+10 : 10)
              const y = above < area.top + (state.mode==='sent'?30:6) ? rect.bottom + (state.commit ? markSize+12 : 12) : above
              el.style.left = clamp(x, area.left + 8, area.right - el.offsetWidth - 8) + 'px'
              el.style.top = clamp(y, area.top + 6, area.bottom - el.offsetHeight - 6) + 'px'
            }
            const stop = watchLayout(root, place)
            const resize = new ResizeObserver(place); resize.observe(box.current)
            const dismiss = outside(box, () => { if (!savingRef.current && pending===state) show(null) })
            field.current.focus({preventScroll:true})
            if(state.editing) field.current.setSelectionRange(field.current.value.length,field.current.value.length)
            return () => { stop(); resize.disconnect(); dismiss(); highlight(owner, []) }
          }, [state])
          async function save() {
            if (savingRef.current || pending !== state) return
            if (crossesPanes(state.route) && !state.editing && mainId() !== state.sessionId) { setError(t('noMain')); return }
            const body = comment.trim()
            if(state.commit) {
              if(body===state.comment) {show(null);return}
              savingRef.current=true;setSaving(true);setError('')
              try {
                const ok=await state.commit(body)
                if(!ok) {setError(t(state.mode==='sent'?'cannotEdit':'busy'));return}
                if(pending===state) show(null)
              } catch {setError(t('editFailed'))}
              finally {savingRef.current=false;setSaving(false)}
              return
            }
            if (state.route === 'forward' && !state.editing) {
              // Resolve the destination only on confirmation. Esc leaves the sidebar alone.
              savingRef.current = true
              setSaving(true); setError('')
              try {
                await ask(state.sourceId, (input,id) => putNote(input,state,body,t,id))
                if (pending === state) show(null)
              } catch (err) {
                console.warn('[chat-extras] open side with note',err)
                setError(t(err?.sidechatHint || 'failed'))
              } finally { savingRef.current=false; setSaving(false) }
              return
            }
            const input = inputFor(state.sessionId)
            if (!putNote(input,state,body,t)) { setError(t('busy')); return }
            show(null); input.focus()
          }
          return h('div', { ref:box, className:'ce ce-comment', 'data-route':state.route, 'data-chat-extras-annotation-composer':'', role:'dialog', 'aria-label':t(state.editing?'editNote':'annotate') },
            state.mode==='sent' ? h('span',{className:'ce-dest ce-stage-hint'},t('sendLater')) : state.route !== 'main' && h('span',{className:'ce-dest'},t(state.route==='back'?'addBack':state.route==='forward'?'ask':'addSide')),
            h('textarea', { ref:field, readOnly:saving, rows:1, placeholder:t('commentPlaceholder'), value:comment, 'aria-label':t('commentPlaceholder'),
              onChange:e=>{setComment(e.target.value); e.target.style.height='auto'; e.target.style.height=Math.min(e.target.scrollHeight,110)+'px'},
              onKeyDown:e=>{e.stopPropagation();if(e.key==='Enter' && !e.shiftKey && !e.nativeEvent.isComposing && e.keyCode!==229){e.preventDefault();save()}} }),
            state.editing && state.reselect && h('button',{type:'button',className:'ce-change-selection',disabled:saving,
              onClick:()=>{show(null);state.reselect(comment.trim())}},t('reselect')),
            h('button', {type:'button',className:'ce-up',disabled:saving,'aria-label':t(state.mode==='sent'?'stageNote':state.editing?'applyNote':'save'),onClick:save},
              state.editing?h(IconCheckOutlineMedium,{size:16}):icon('arrow-up',14)),
            error && h('div',{className:'ce-error',role:'alert'},error))
        }
        // The sidebar host is the main session, not the source's parent in
        // DSH's lineage tree. A fresh side chat deliberately has no parent.
        const mainId = () => ctx.sidebarRight.mounted.getSnapshot()
        const isSide = root => !!root && (root.dataset.conversationVariant === 'embedded' || !!root.closest('[data-sidechat],[data-sidebar-chat]'))
        // One side-chat destination per main session. The DSH tab inventory is
        // authoritative even when the sidebar is collapsed or a file is active.
        const opening = new Set()
        const sideCache = new Map()
        const sideKey = main => 'dsh.chat-extras.side.v1.' + main
        function rememberSide(main, id) {
          if (sideCache.get(main) === id) return
          sideCache.set(main,id)
          try { localStorage.setItem(sideKey(main),id) } catch {}
        }
        function savedSide(main) {
          let id = sideCache.get(main)
          try { id ||= localStorage.getItem(sideKey(main)) } catch {}
          if (!id || id === main) return
          const row = ctx.sessions.list.getSnapshot().byId[id]
          if (!row || row.origin === 'subagent' || (row.origin === 'side' && row.parentId !== main)) return
          if (ctx.get('workspaces')?.list.getSnapshot().archivedSessionIds?.includes(id)) return
          return id
        }
        function sideTabs(main) {
          const prefix = sidechatAddress('')
          const rows = ctx.sidebarRight.tabsIn(main)
          const result = []
          for (const tab of rows) {
            if (tab.kind !== 'sidechat' || !tab.contentId?.startsWith(prefix)) continue
            let id
            try { id = decodeURIComponent(tab.contentId.slice(prefix.length)) } catch { continue }
            if (id && id !== main) result.push({ tabId:tab.id, id })
          }
          return result
        }
        function sideTarget(main, tabs = sideTabs(main)) {
          const active = ctx.sidebarRight.active()?.id
          const saved = savedSide(main)
          return tabs.find(tab => tab.tabId === active) || tabs.find(tab => tab.id === saved)
            || tabs.at(-1) || (saved ? {id:saved} : undefined)
        }
        function keepOnly(main, keep) {
          // Retire tab occurrences only. Never delete or archive a session, and
          // never touch a terminal, file or another main session's layout.
          if (main !== mainId() || !keep?.tabId) return
          const tabs = sideTabs(main)
          if (!tabs.some(tab => tab.tabId === keep.tabId && tab.id === keep.id)) return
          rememberSide(main, keep.id)
          for (const tab of tabs) {
            if (tab.tabId === keep.tabId) continue
            inputFor(tab.id)?.persistCurrentDraft?.()
            ctx.sidebarRight.closeIn(main, tab.tabId)
          }
        }
        ctx.effect(() => {
          let stopped = false, scheduled = false
          const sync = () => {
            if (scheduled || stopped) return
            scheduled = true
            queueMicrotask(() => {
              scheduled = false
              const main = mainId()
              if (stopped || !main || opening.has(main)) return
              const tabs = sideTabs(main)
              if (tabs.length) keepOnly(main,sideTarget(main,tabs))
            })
          }
          const onTabs = ctx.sidebarRight.openTabs.subscribe(sync)
          const onMain = ctx.sidebarRight.mounted.subscribe(sync)
          sync()
          return () => { stopped = true; onTabs(); onMain() }
        }, 'chat-extras: one side chat per main conversation')

        const sideReady = () => !!ctx.sidebarRightTabs.get('sidechat')
        async function checkSidechat() {
          if (sideReady()) return
          let status
          try {
            const response = await fetch('/chat-extras/api/sidechat', {cache:'no-store'})
            if (response.ok) status = (await response.json()).status
          } catch {}
          if (sideReady()) return
          const hints = {installing:'sideInstalling', restart:'sideRestart', disabled:'sideDisabled', failed:'sideFailed'}
          throw Object.assign(new Error('Side Chat unavailable'), {sidechatHint:hints[status] || 'sideMissing'})
        }
        async function ask(sessionId, initialize, fresh = false) {
          const main = mainId()
          if (!sideReady()) await checkSidechat()
          if (mainId() !== main) throw new Error('main conversation changed')
          if (!main || opening.has(main)) throw new Error('sidebar busy')
          if (sessionId !== main && !isSide(rootFor(sessionId))) throw new Error('source no longer visible')
          const source = ctx.sessions.list.getSnapshot().byId[main]
          if (!source || source.origin === 'subagent') throw new Error('main session unavailable')
          opening.add(main)
          try {
            const previous = sideTarget(main)
            let id = previous?.id
            if (fresh || !id) {
              const workspace = ctx.get('workspaces')?.list.getSnapshot().items.find(w => w.sessionIds.includes(main))
              id = await ctx.sessions.create(workspace ? {workspaceId:workspace.workspaceId} : {cwd:source.cwd})
            }
            if (!id || id === main) throw new Error('invalid side session')
            await ctx.sessions.using(id, {source:'chatExtras',facets:{conversation:true}}, async ref => {
              await ref.ready
              if (mainId() !== main) throw new Error('main conversation changed')
              const current = sideTarget(main)
              if (current?.id !== previous?.id) throw new Error('side conversation changed')
              if (fresh && current?.tabId) inputFor(current.id)?.persistCurrentDraft?.()
              const placement = fresh && current?.tabId ? {replaceTab:current.tabId} : {revealIfOpened:true}
              ctx.sidebarRight.openResourceIn(main, sidechatAddress(id), placement)
              const tab = sideTabs(main).find(item => item.id === id)
              if (mainId() !== main || !tab) throw new Error('sidebar did not open')
              keepOnly(main,tab)
              const input = inputFor(id)
              if (!input || (initialize && !initialize(input,id))) throw new Error('side composer unavailable')
              requestAnimationFrame(() => { if (mainId() === main && sideTarget(main)?.id === id) inputFor(id)?.focus() })
            })
          } finally { opening.delete(main) }
        }
        function newSide(source) {
          if (!source) return
          ask(source, undefined, true).catch(err => {
            inputFor(source)?.notify('error', ctx.locale.bind(NS)(err?.sidechatHint || 'failed'))
            console.warn('[chat-extras] new side',err)
          })
        }
        // DSH rc.4 rejects duplicate command names. Preserve the registered
        // /side descriptor and restore it on unload. Never change sessions.fork.
        ctx.effect(() => {
          const t = ctx.locale.bind(NS)
          const cmd = { name:'side', label:()=>t('newSide'), description:()=>t('newSideDesc'),
            available:()=>true, ui:{kind:'action',run:s=>newSide(s.sessionId)} }
          const registry = ctx.commandUi.live?.contributions
          let installed, previous, fallback
          const sync = () => {
            const current = registry?.get('side')
            if (!sideReady()) {
              if (installed && current === installed) registry.set('side',previous)
              installed = previous = undefined
              fallback?.()
              fallback = undefined
            } else if (current?.ui?.kind === 'action') {
              if (current === installed) return
              fallback?.()
              fallback = undefined
              previous = current
              installed = {...current,...cmd}
              registry.set('side',installed)
            } else if (!fallback) {
              const name = 'newside'
              if (!registry?.has(name)) fallback = ctx.commandUi.register({...cmd, name})
            }
          }
          const unsubscribe = ctx.sidebarRightTabs.subscribe(sync)
          sync()
          const start = e => {
            if (!sideReady() || !e.target.closest?.('[data-better-sidechat-new],[data-better-sidechat-quick-new],button[data-sidebar-right-guide-entry="sidechat"],[data-sidebar-right-guide-entry="sidechat"] > button:first-child')) return
            if (!mainId()) return
            e.preventDefault(); e.stopPropagation(); newSide(mainId())
          }
          document.addEventListener('click',start,true)
          return () => {
            unsubscribe(); fallback?.(); document.removeEventListener('click',start,true)
            if (installed && registry.get('side') === installed) registry.set('side',previous)
          }
        }, 'chat-extras: independent sidebar command')
        let flash=null, flashTimer, travel=0, flashSeq=0
        const listeners=new Set()
        const subscribeFlash=fn=>{listeners.add(fn);return ()=>listeners.delete(fn)}
        function announce(value,ms=6000) {
          clearTimeout(flashTimer)
          flash=value?{...value,seq:++flashSeq,ms}:null
          if(value && !value.replace) flashTimer=setTimeout(()=>announce(null),ms)
          listeners.forEach(fn=>fn())
        }
        ctx.effect(()=>{
          const stop=ctx.sidebarRight.mounted.subscribe(()=>{travel++;if(flash)announce(null)})
          return ()=>{stop();travel++;clearTimeout(flashTimer);flash=null}
        },'chat-extras: clear temporary controls')
        function Flash({t}) {
          const item=React.useSyncExternalStore(subscribeFlash,()=>flash)
          React.useEffect(()=>{
            if(!item) return
            const cancel=e=>{if(e.key==='Escape'&&!e.isComposing && !pending) announce(null)}
            document.addEventListener('keydown',cancel)
            return ()=>document.removeEventListener('keydown',cancel)
          },[item])
          if(!item) return null
          if(!item.replace && nativeToast) {
            const close=()=>{if(flash===item)announce(null)}
            const actions=item.run?[{label:item.action,prefix:item.label?'  ':'',onClick:()=>{
              if(flash!==item)return
              close();item.run()
            }}]:undefined
            return h(nativeToast,{key:item.seq,text:item.label||'',holdMs:Math.max(1000,item.ms-1000),actions,onDone:close})
          }
          return bodyPortal(h('div',{className:'ce ce-flash',role:'status'},
            item.label,item.run && h('button',{type:'button',onClick:()=>{announce(null);item.run()}},item.action),
            h('button',{type:'button','aria-label':t('cancel'),onClick:()=>announce(null)},icon('x',12))))
        }
        const pauseFrame=()=>new Promise(resolve=>requestAnimationFrame(resolve))
        function bookmark(root) {
          const s=root?.querySelector('[data-conversation-scroll]')
          if(!s || !s.clientHeight) return
          const top=s.getBoundingClientRect().top
          const node=[...s.querySelectorAll('[data-chat-node-key]')].find(el=>{
            const b=el.getBoundingClientRect()
            return b.height && b.bottom>top && b.top<top+s.clientHeight
          })
          return {id:root.dataset.conversationSession,key:node?.dataset.chatNodeKey,part:node?.dataset.chatGroupPart,
            y:node?.getBoundingClientRect().top-top,top:s.scrollTop,tail:s.scrollHeight-s.clientHeight-s.scrollTop<3}
        }
        function returnTo(pos) {
          const root=pos && rootFor(pos.id),s=root?.querySelector('[data-conversation-scroll]')
          if(!s) return
          const node=pos.key && [...s.querySelectorAll('[data-chat-node-key]')].find(el=>el.dataset.chatNodeKey===pos.key && el.dataset.chatGroupPart===pos.part)
          if(pos.tail) s.scrollTop=s.scrollHeight
          else if(node && node.getClientRects().length) s.scrollTop+=node.getBoundingClientRect().top-s.getBoundingClientRect().top-pos.y
          else s.scrollTop=pos.top
        }
        const reading=new Map()
        function useReadingPosition(id,card,embedded) {
          React.useLayoutEffect(()=>{
            const root=card?.closest('[data-conversation-content]'),s=root?.querySelector('[data-conversation-scroll]')
            if(!s || !embedded) return
            const pos=reading.get(id)
            let frame=0,restoring=!!pos
            const save=()=>{
              if(!restoring && s.clientHeight && rootFor(id)===root) reading.set(id,bookmark(root))
            }
            let timer
            const scroll=()=>{clearTimeout(timer);timer=setTimeout(save,100)}
            if(pos) frame=requestAnimationFrame(()=>{frame=0;returnTo(pos);restoring=false})
            s.addEventListener('scroll',scroll)
            return ()=>{cancelAnimationFrame(frame);clearTimeout(timer);s.removeEventListener('scroll',scroll);save()}
          },[card,id,embedded])
        }
        // Resolve only the original conversation. Never invoke the new-chat path
        // when following an old annotation; preserve a newer tab's draft.
        async function loadSource(record,button,history) {
          const host=button.closest('[data-conversation-content]'),main=mainId()
          const anchor=record.anchor||anchorOf(record.id)
          const id=record.sourceId||anchor?.sourceId||(record.route==='back'?sideTarget(main)?.id:
            record.route==='forward'?main:host?.dataset.conversationSession)
          if(!id || !main) return
          const target=sideTarget(main)
          if(id!==main && (!rootFor(id)||!ctx.sidebarRight.isExpanded()||target?.id!==id)) {
            const row=ctx.sessions.list.getSnapshot().byId[id]
            if(!row || row.origin==='subagent' || opening.has(main) || ctx.get('workspaces')?.list.getSnapshot().archivedSessionIds?.includes(id)) return
            if(target?.id) inputFor(target.id)?.persistCurrentDraft?.()
            const placement=target?.tabId && target.id!==id ? {replaceTab:target.tabId} : {revealIfOpened:true}
            ctx.sidebarRight.openResourceIn(main,sidechatAddress(id),placement)
            if(!ctx.sidebarRight.isExpanded()) ctx.sidebarRight.toggleExpanded()
          } else if(id===main && ctx.sidebarRight.isFullscreen?.()) ctx.sidebarRight.exitFullscreen()
          for(let i=0;i<100 && (!rootFor(id)||!ctx.sessions.binding(id));i++) await pauseFrame()
          if(main!==mainId() || !button.isConnected || !rootFor(id)) return
          const session=ctx.sessions.binding(id)?.session
          if(!noteRange(record,button,history) && session) {
            if(Number.isSafeInteger(anchor?.seq) && session.loadThrough) await session.loadThrough(anchor.seq)
            else for(let page=0;page<12 && ctx.sessions.binding(id)?.eventSource?.getSnapshot().hasMore && button.isConnected;page++) {
              await session.loadOlder();await pauseFrame()
              if(noteRange(record,button,history)||session.getSnapshot().historyLoadStatus==='error') break
            }
          }
          await pauseFrame();await pauseFrame()
          if(anchor) for(let i=0;i<24 && button.isConnected && mainId()===main && !noteRange(record,button,history);i++) await pauseFrame()
          if(mainId()===main) return rootFor(id)
        }
        // History prepends and pane expansion can reconcile an old tail-follow
        // position a few frames AFTER loadThrough resolves. Correct only when
        // the intended line is offscreen, and relinquish control on user input.
        function settleJump(record,button,history,token) {
          const start=performance.now()
          let frame
          const events=['wheel','pointerdown','touchstart','keydown']
          function stop() {
            cancelAnimationFrame(frame)
            for(const event of events) window.removeEventListener(event,stop,true)
          }
          const check=()=>{
            if(!button.isConnected || token!==travel || performance.now()-start>850) {stop();return}
            const found=noteRange(record,button,history)
            if(found) {
              const rect=markerRect(found.range),area=bounds(found.source)
              if(rect && (rect.top<area.top || rect.bottom>area.bottom)) revealRange(found.source,found.range)
            }
            frame=requestAnimationFrame(check)
          }
          for(const event of events) window.addEventListener(event,stop,{capture:true,passive:true})
          frame=requestAnimationFrame(check)
        }
        async function navigate(record,button,history,group,t) {
          const token=++travel, main=mainId(), side=sideTarget(main), expanded=ctx.sidebarRight.isExpanded()
          const positions=[bookmark(rootFor(main)),side && bookmark(rootFor(side.id))].filter(Boolean)
          const focus=document.activeElement
          const start=button.closest('[data-conversation-content]')
          const clicked=noteRange(record,button,history)
          try {
            if(!clicked || (record.route==='back'&&!expanded)) await loadSource(record,button,history)
            if(travel!==token || !button.isConnected || main!==mainId()) return false
            const found=noteRange(record,button,history)
            if(!found || !inspectNote(record,button,history,group)) return false
            if(!clicked || start!==found.source) settleJump(record,button,history,token)
            const changed=positions.some(pos=>Math.abs((rootFor(pos.id)?.querySelector('[data-conversation-scroll]')?.scrollTop??pos.top)-pos.top)>24)
            if(changed || start!==found.source || !clicked) {
              const visited=sideTarget(main)?.id
              announce({action:t('returnTo'),run:async()=>{
                if(main!==mainId() || sideTarget(main)?.id!==visited) return
                travel++;endInspection()
                if(side && side.id!==visited) {
                  inputFor(visited)?.persistCurrentDraft?.()
                  const tab=sideTarget(main)
                  ctx.sidebarRight.openResourceIn(main,sidechatAddress(side.id),tab?.tabId?{replaceTab:tab.tabId}:{revealIfOpened:true})
                  for(let i=0;i<90 && !rootFor(side.id);i++) await pauseFrame()
                }
                if(main!==mainId()) return
                if(!expanded && ctx.sidebarRight.isExpanded()) ctx.sidebarRight.toggleExpanded()
                await pauseFrame();await pauseFrame()
                positions.forEach(returnTo)
                const restore=focus?.isConnected && focus!==document.body ? focus : button
                restore.focus({preventScroll:true})
              }},15000)
            }
            return true
          } catch {return false}
        }
        function Preview({value,lines,t,full=false,onClick,label,className,disabled}) {
          const [open,setOpen]=React.useState(false),[overflow,setOverflow]=React.useState(false)
          const ref=React.useRef(null)
          React.useLayoutEffect(()=>{
            const p=ref.current
            const measure=()=>setOverflow(p.scrollHeight>lines*19+1)
            const observer=new ResizeObserver(measure)
            observer.observe(p);measure()
            return ()=>observer.disconnect()
          },[value,lines])
          return h(React.Fragment,null,h('button',{ref,type:'button',className,disabled,onClick,
            'aria-label':label+' · '+value,style:full||open?undefined:{maxHeight:lines*19,overflow:'hidden'}},value),
            !full && overflow && h('button',{type:'button',className:'ce-expand','aria-expanded':open,
              onKeyDown:e=>e.stopPropagation(),onClick:e=>{e.stopPropagation();setOpen(!open)}},t(open?'collapse':'expand')))
        }
        function beginNote(sourceRoot, text, route, t) {
          const selection = window.getSelection()
          if (!text || !selection?.rangeCount || !sourceRoot) return
          const sourceId = sourceRoot.dataset.conversationSession
          const toMain = route === 'back'
          const targetId = toMain ? mainId() : sourceId
          if (!targetId || !inputFor(targetId) || (toMain && (sourceId===targetId || !rootFor(targetId)))) {
            inputFor(sourceId)?.notify('error',t('noMain')); return
          }
          const rect = selection.getRangeAt(0).getBoundingClientRect()
          const anchor = capture()
          show({id:crypto.randomUUID(),sessionId:targetId,sourceId,route,text,anchor,rect})
        }
        function SelectionActions({sessionId, readText, dismiss, clearSelection, t}) {
          const task=React.useSyncExternalStore(subscribeFlash,()=>flash)
          const replace=task?.replace && task.sourceId===sessionId
          const ref=React.useRef(null)
          const [side,setSide]=React.useState(()=>isSide(rootFor(sessionId)))
          React.useLayoutEffect(()=>{ setSide(isSide(ref.current?.closest('[data-conversation-content]') || rootFor(sessionId))) },[sessionId])
          function choose(route) {
            const root = ref.current?.closest('[data-conversation-content]') || rootFor(sessionId)
            const text = readText()
            if(task?.replace) announce(null)
            if (text) beginNote(root,text,route,t)
            clearSelection();dismiss()
          }
          return h('div',{ref,className:'ce ce-selection',onPointerDown:e=>e.preventDefault()},
            replace && h('button',{type:'button','data-ce-replace':'',onClick:()=>{
              const text=readText(),anchor=capture()
              if(text && anchor && task===flash) {
                task.replace({text,anchor:{...anchor,sourceId:sessionId},sourceId:sessionId})
                clearSelection();dismiss()
              }
            }},t('useSelection')),
            h('button',{type:'button','data-chat-extras-annotate':'',onClick:()=>choose(side?'side':'main')},t(side?'addSide':'annotate')),
            side ? h('button',{type:'button','data-chat-extras-add-back':'',onClick:()=>choose('back')},t('addBack'))
                 : h('button',{type:'button','data-chat-extras-ask-side':'',onClick:()=>choose('forward')},t('ask')))
        }
        // Recognize only the structured quote format this plugin sends. Keep the
        // original message untouched for copying, editing, export and the model.
        const SENT_ID = 'chat-extras-annotations'
        // Markdown examples in fenced code are ordinary editable body text.
        function* quoteRuns(text) {
          let fence
          for(const m of text.matchAll(/^ {0,3}(?:(`{3,}|~{3,})([^\r\n]*)|>[^\r\n]*(?:\r?\n {0,3}>[^\r\n]*)*)/gm)) {
            if(m[1]) {
              if(!fence) fence=m[1]
              else if(m[1].startsWith(fence) && !m[2].trim()) fence=null
            } else if(!fence) yield m
          }
        }
        function parseNotes(text) {
          const spans = []
          if (!text.includes('所选文本：')) return spans
          for (const m of quoteRuns(text)) {
            const raw = m[0].replace(/\r\n/g,'\n').replace(/^ {0,3}>[ \t]?/gm,'')
            const header = /^(?:来自(侧聊|主聊) · )?所选文本：/.exec(raw)
            if (!header) continue
            const rest = raw.slice(header[0].length), sep = '\n用户评论：'
            const at = rest.indexOf(sep)
            const selected = at < 0 ? rest : rest.slice(0,at)
            if (!selected.trim()) continue
            const n = spans.length + 1
            spans.push({start:m.index,end:m.index+m[0].length,record:{id:'sent-'+n,n,text:selected,
              comment:at<0 ? '' : rest.slice(at+sep.length),route:header[1]==='侧聊'?'back':header[1]==='主聊'?'forward':'main'}})
          }
          return spans
        }
        const sentRule = {
          id:SENT_ID, order:-30,
          match(text,from) {
            const spans = parseNotes(text)
            const i = spans.findIndex(s=>s.start>=from)
            if (i<0) return
            let {start,end}=spans[i]
            // Consume adjacent annotations in one pass. Interleaved user text
            // remains in the host's normal renderer, including ordinary quotes.
            for(let j=i+1;j<spans.length && /^\s*$/.test(text.slice(end,spans[j].start));j++) end=spans[j].end
            if(i===0) return {id:SENT_ID,start,end,data:{records:spans.map(s=>s.record)}}
            if(start-2>=from && text.slice(start-2,start)==='\n\n') start-=2
            return {id:'text',start,end,data:{text:text.slice(start,end),display:''}}
          },
        }
        // Match a real outgoing inbox ID with its submitted draft before the
        // editor clears it. Only range coordinates and routing IDs are saved.
        function sentKey(sessionId,id) { return 'dsh.sent-notes.'+sessionId+'.'+id }
        function locations(batch) {
          return batch.map(({id,route,sourceId,anchor})=>({id,route,sourceId,anchor:anchor||anchorOf(id)}))
        }
        function saveLocations(sessionId,id,batch) {
          const snapshot=locations(batch)
          storePosition(sentKey(sessionId,id),snapshot,sessionId).then(saved=>{
            if(saved)for(const row of snapshot)if(row.anchor)retireDraft(sessionId,row.id)
          })
        }
        function useSentLocations(sessionId,input) {
          React.useEffect(()=>{
            const feed=ctx.sessions.binding(sessionId)?.eventSource
            if (!feed) return
            let previous=null
            const staged=[]
            const stage=()=>{
              const phase=input.state.getSnapshot().phase
              if(phase==='sending' && previous!=='sending') {
                const selected=notes(input.draftSnapshot)
                if(selected.length) {
                  staged.push(selected)
                  if(staged.length>5) staged.shift()
                }
              }
              previous=phase
            }
            const observe=()=>{
              const change=feed.getSnapshot().change
              if(change.kind!=='append'||!staged.length) return
              for(const {event} of change.entries) {
                const incoming=event.type==='agent/inbox/spliced' ? event.data.inserted : event.type==='user/message' ? [event.data] : []
                for(const message of incoming || []) {
                  if(message.source?.kind!=='user' || !message.id) continue
                  const parsed=parseNotes(message.content.filter(b=>b.type==='text').map(b=>b.text).join('\n'))
                  const index=staged.findLastIndex(batch=>batch.length===parsed.length && batch.every((r,i)=>
                    r.text===parsed[i].record.text && r.comment===parsed[i].record.comment))
                  if(index<0) continue
                  const batch=staged.splice(index,1)[0]
                  saveLocations(sessionId,message.id,batch)
                }
              }
            }
            const stopInput=input.state.subscribe(stage), stopFeed=feed.subscribe(observe)
            return ()=>{stopInput();stopFeed()}
          },[sessionId,input])
        }
        function sentRecords(button,records,baseId) {
          const root=button.closest('[data-conversation-content]')
          const key=button.closest('[data-chat-node-key]')?.dataset.chatNodeKey || ''
          const prefix='13:input-message'
          if(!root || !key.startsWith(prefix)) return records
          const positionKey=sentKey(root.dataset.conversationSession,baseId||key.slice(prefix.length))
          const meta=readPosition(positionKey)
          return records.map((r,i)=>{
            const stored=Array.isArray(meta) && meta.length===records.length ? meta[i] : null
            const route=stored?.route || (isSide(root) && r.route==='main'?'side':r.route)
            // Legacy sent-1 IDs repeat in every message. Scope repaired
            // positions by session, stable message key and original ordinal.
            const id=stored?.id && !/^sent-\d+$/.test(stored.id) && stored.id!=='0' ? stored.id : positionKey+':'+i
            return {...r,id,route,sourceId:stored?.sourceId,anchor:stored?.anchor,reviewKey:'dsh.review.'+positionKey.slice(15)+'.'+i}
          })
        }
        // Source (colour and numbering) is independent of the destination draft.
        const sideOrigin=r=>r.route==='side'||r.route==='back'
        const groupLabel=(side,n,t)=>t(side?'sideNotes':'mainNotes')+' '+n
        function NoteGroups({records,...props}) {
          const groups=React.useMemo(()=>{
            const main=[],side=[]
            for(const r of records) {
              const group=sideOrigin(r)?side:main
              const repeat=group.filter(other=>other.sourceId===r.sourceId && other.text===r.text).length
              const same=other=>sideOrigin(other)===sideOrigin(r) && other.sourceId===r.sourceId
              const total=records.filter(other=>same(other) && other.text===r.text).length
              const context=records.find(other=>same(other) && other.text!==r.text && other.text.includes(r.text))?.text
              group.push({...r,n:group.length+1,repeat,total,context})
            }
            return [main,side]
          },[records])
          return groups.map((group,i)=>group.length ? h(NoteGroup,{...props,key:i,records:group,side:!!i}) : null)
        }
        function NoteGroup({records,side,mode,t,locked,update,edit,remove,replace}) {
          const trigger=React.useRef(null),panelId=React.useId()
          const [open,setOpen]=React.useState(false)
          const close=React.useCallback(()=>setOpen(false),[])
          const [flags,setFlags]=React.useState({})
          React.useEffect(()=>{
            if(mode!=='sent') return
            let active=true
            const keys=records.map(r=>r.reviewKey).filter(Boolean)
            if(keys.length) hydrate(keys,trigger.current?.closest('[data-conversation-content]')?.dataset.conversationSession).then(()=>{if(active)setFlags(Object.fromEntries(keys.map(k=>[k,!!readPosition(k)])))})
            return ()=>{active=false}
          },[mode,records])
          const label=groupLabel(side,records.length,t)
          function toggle(r) {
            if(!r.reviewKey) return
            const value=!flags[r.reviewKey]
            storePosition(r.reviewKey,value,trigger.current?.closest('[data-conversation-content]')?.dataset.conversationSession)
            setFlags({...flags,[r.reviewKey]:value})
          }
          async function reselect(record,value=record.comment) {
            const button=trigger.current,host=button?.closest('[data-conversation-content]')
            if(!host)return
            const id=host.dataset.conversationSession
            close()
            const source=await loadSource(record,button,mode!=='draft').catch(()=>null)
            if(!source || !button.isConnected) {inputFor(id)?.notify('error',t('notFound'));return}
            const sourceId=source.dataset.conversationSession
            const found=noteRange(record,button,mode!=='draft')
            if(found) {revealRange(source,found.range);settleJump(record,button,mode!=='draft',++travel)}
            announce({trigger:button,sourceId,label:t('selectAgain'),replace:async next=>{
              const currentTurn=Number(button.closest('[data-chat-turn]')?.dataset.chatTurn)
              if(mode!=='draft' && id===sourceId && currentTurn && next.anchor.turn>=currentTurn) {
                inputFor(id)?.notify('error',t('invalidRange'));return
              }
              announce(null)
              if(!button.isConnected || actions.current.locked) return
              const current=actions.current.records.find(r=>r.id===record.id)
              if(!current || current.text!==record.text || current.comment!==record.comment) return
              if(mode==='sent') {
                const pencil=button.closest('[data-chat-node-key]')?.querySelector('[data-chat-extras-edit]')
                const ok=await openMessageEditors.get(pencil)?.(pencil,{note:record,value,replacement:next})
                if(!ok) inputFor(id)?.notify('error',t('cannotEdit'))
              } else if(mode==='edit') {update(record.id,value);replace(record.id,next)}
              else if(!changeNotes(inputFor(id),record.id,value,id,next)) inputFor(id)?.notify('error',t('busy'))
            }})
          }
          const actions=React.useRef(null)
          React.useLayoutEffect(()=>{actions.current={locked,update,records,close,reselect}})
          React.useLayoutEffect(()=>{
            const button=trigger.current
            return ()=>{if(button && flash?.trigger===button) announce(null)}
          },[])
          // Only the expanded historical group (or its brief inspection)
          // participates in layout. Closed history stays out of the registry.
          React.useLayoutEffect(()=>{
            if(mode==='sent') {
              if(!open) return
              frameNotes(trigger.current,records)
            }
            return registerMarks(trigger.current,records,mode,actions)
          },[records,mode,mode==='sent' && open])
          function editItem(record,event) {
            close()
            if(mode==='sent') editFromMark(record,trigger.current,mode,actions)
            else edit(record,event,reselect)
          }
          function discard(id) {
            remove(id===null?new Set(records.map(r=>r.id)):id)
            if(id===null||records.length===1) {
              const editor=trigger.current?.closest('.ce-edit')
              close()
              if(editor) requestAnimationFrame(()=>editor.querySelector('.ce-edit-text')?.focus({preventScroll:true}))
            }
          }
          return h(React.Fragment,null,
            h('button',{ref:trigger,type:'button',className:'ce-summary','data-note-origin':side?'side':'main',
              'data-chat-extras-notes':mode==='draft'?'':undefined,'data-ce-sent-notes':mode==='sent'?'':undefined,
              'data-count':records.length,'data-returned':records.some(r=>r.route==='back')||undefined,
              'aria-label':label,'aria-expanded':open,'aria-haspopup':'dialog','aria-controls':open?panelId:undefined,
              disabled:mode==='edit' && locked,onClick:e=>{e.stopPropagation();setOpen(v=>!v)},
              onKeyDown:e=>{if(e.key==='ArrowDown'||e.key==='ArrowUp') {
                e.preventDefault();e.stopPropagation();setOpen(true)
                requestAnimationFrame(()=>document.getElementById(panelId)?.firstElementChild?.focus({preventScroll:true}))
              }}},icon('message-square-text',14),label),
            open && h(NotePanel,{records,flags,toggle,reselect,trigger,panelId,t,close,locked,actions,readOnly:mode==='sent',update,
              edit:editItem,remove:discard}))
        }
        function SentNotes({node,interactive,t}) {
          const host=React.useRef(null), raw=node.data.records
          const [records,setRecords]=React.useState(raw)
          React.useLayoutEffect(()=>{
            if(!interactive) return
            const button=host.current,root=button.closest('[data-conversation-content]')
            const id=button.closest('[data-chat-node-key]')?.dataset.chatNodeKey?.slice('13:input-message'.length)
            let live=true
            const sync=()=>{if(live) setRecords(sentRecords(button,raw))}
            sync()
            if(root && id) hydrate([sentKey(root.dataset.conversationSession,id)],root.dataset.conversationSession).then(sync)
            return ()=>{live=false}
          },[raw,interactive])
          if(!interactive) return h('span',{'data-text-interaction-exclude':''},[false,true].map(side=>{
            const n=raw.filter(r=>sideOrigin(r)===side).length
            return n ? groupLabel(side,n,t) : ''
          }).filter(Boolean).join('  '))
          return h('span',{ref:host,className:'ce ce-sent','data-text-interaction-exclude':''},
            h(NoteGroups,{records,t,mode:'sent'}))
        }
        ctx.effect(()=>ctx.uiConversation.userText.register(sentRule),'chat-extras: sent annotation syntax')
        ctx.effect(()=>ctx.slots.inject('conversation.user.text.node',()=>ctx.slots.register({
          name:'conversation.user.text.node',key:SENT_ID,locale:NS,priority:100,
        },SentNotes)),'chat-extras: sent annotation pill')
        // Resolve within the correct source conversation, regardless of destination.
        function sourceFor(record,host) {
          if(!host) return null
          if(record.sourceId) return rootFor(record.sourceId)
          if(record.route==='back') return [...document.querySelectorAll('[data-conversation-content]')].find(r=>isSide(r)&&r.getClientRects().length)
          return record.route==='forward' ? rootFor(mainId()) : host
        }
        // Older clients only serialized the quote. Recover from the source pane
        // and the transcript as it stood before this message, never from the
        // comment, the current message, or a later reply in this conversation.
        function recoverRange(root,record,button,history,anchor) {
          const text=record.text.trim()
          if(!text) return null
          const before=history && root.contains(button)?button.closest('[data-chat-node-key]'):null
          const sources=[...root.querySelectorAll('[data-chat-node-key] [data-text-interaction-source]')]
          const nearest=[],contextual=[]
          const limit=anchor?1:record.total||1
          for(const el of sources.reverse()) {
            const node=el.closest('[data-chat-node-key]')
            if(before && (node===before || !(node.compareDocumentPosition(before)&Node.DOCUMENT_POSITION_FOLLOWING))) continue
            if(anchor && (node.dataset.chatNodeKey!==anchor.key || node.dataset.chatGroupPart!==anchor.part)) continue
            if(!anchor && node.dataset.chatGroupPart==='reasoning') continue
            if(!el.getClientRects().length || el.closest('[hidden],[inert],[data-ce-replaced]') ||
               el.checkVisibility?.({visibilityProperty:true,opacityProperty:true})===false) continue
            const value=el.textContent, index=[...node.querySelectorAll('[data-text-interaction-source]')].indexOf(el)
            const hits=[]
            for(let i=value.indexOf(text);i!==-1;i=value.indexOf(text,i+1)) hits.push(i)
            if(!hits.length) continue
            // An offset can move when Markdown rendering changes. Stay in the
            // original node and recover by occurrence before using proximity.
            if(anchor) {
              if(index!==anchor.index && node.querySelectorAll('[data-text-interaction-source]')[anchor.index]?.textContent.includes(text)) continue
              const contextualHit=hits.find(i=>fingerprint(value.slice(Math.max(0,i-24),i))===anchor.before &&
                fingerprint(value.slice(i+text.length,i+text.length+24))===anchor.after)
              const start=contextualHit ?? hits[anchor.occurrence] ?? hits.reduce((a,b)=>Math.abs(b-anchor.from)<Math.abs(a-anchor.from)?b:a)
              hits.splice(0,hits.length,start)
            }
            const here=[],inContext=[]
            const context=record.context, longer=context ? value.indexOf(context) : -1
            for(const start of hits) {
              const matchesContext=longer>=0 && start>=longer && start+text.length<=longer+context.length
              if(here.length>=limit && !matchesContext) continue
              const range=rangeAt(el,start,start+text.length,record.text)
              if(!range?.getClientRects().length || range.startContainer.parentElement?.closest('[data-text-interaction-exclude]')) continue
              if(anchor) return {range,source:root}
              if(here.length<limit) here.push(range)
              if(matchesContext) inContext.push(range)
              if(here.length>=limit && (longer<0 || inContext.length>=limit)) break
            }
            // Prepend older nodes so duplicate legacy notes retain reading order.
            if(nearest.length<limit) nearest.unshift(...here.slice(0,limit-nearest.length))
            if(inContext.length) contextual.unshift(...inContext.slice(0,limit-contextual.length))
            if(nearest.length>=limit && (!context || contextual.length>=limit)) break
          }
          const found=contextual.length>=limit ? contextual : nearest
          const range=found[Math.min(record.repeat||0,found.length-1)]
          return range ? {range,source:root} : null
        }
        function noteRange(record,button,history) {
          const host=button?.closest('[data-conversation-content]')
          const anchor=record.anchor||anchorOf(record.id)
          const source=sourceFor(anchor?.sourceId && !record.sourceId ? {...record,sourceId:anchor.sourceId} : record,host)
          if(!source || !source.getClientRects().length) return null
          if(anchor) {
            if(anchor.sourceId && anchor.sourceId!==source.dataset.conversationSession) return null
            const range=locate(source,anchor,record.text)
            if(range?.getClientRects().length) return {range,source}
          }
          return recoverRange(source,record,button,history,anchor)
        }
        // Include the nearby original lines in the viewport when opening an
        // old pill. Never highlight the entire set or open another conversation.
        function frameNotes(button,records) {
          const regions=new Map()
          for(const record of records) {
            const found=noteRange(record,button,true)
            if(!found) continue
            const {source,range}=found
            const rect=markerRect(range)
            if(!rect) continue
            const group=regions.get(source)||{top:rect.top,bottom:rect.bottom}
            group.top=Math.min(group.top,rect.top)
            group.bottom=Math.max(group.bottom,rect.bottom)
            regions.set(source,group)
          }
          for(const [source,group] of regions) {
            const scroll=source.querySelector('[data-conversation-scroll]'), area=bounds(source)
            if(!scroll) continue
            const top=group.top-markSize-markGap-9
            const bottom=Math.max(group.bottom,source.contains(button)?button.getBoundingClientRect().bottom:0)+9
            if(top<area.top && bottom-top<=area.bottom-area.top) scroll.scrollTop+=top-area.top
            else if(!source.contains(button) && group.bottom>area.bottom) scroll.scrollTop+=group.bottom-area.bottom+9
          }
        }
        // One layout pass across both panes: even annotations belonging to
        // different messages/drafts compete for space at the same endpoint.
        const markGroups=new Map()
        // Keep the live draft intact while a historical prompt is edited. If
        // more than one editor is open, follow the one last focused per pane.
        const activeEdits=new WeakMap()
        function focusEdit(editor) {
          const pane=editor.closest('[data-conversation-content]')
          if(!pane || activeEdits.get(pane)===editor) return
          activeEdits.set(pane,editor)
          refreshMarks()
        }
        function activeEdit(pane) {
          const editor=activeEdits.get(pane)
          if(editor && pane.contains(editor) && editor.getClientRects().length) return editor
          return [...pane.querySelectorAll('.ce-edit')].find(el=>el.getClientRects().length)
        }
        let refreshMarks=()=>{}, markSerial=0
        function registerMarks(button,records,mode,actions) {
          const id=++markSerial
          markGroups.set(id,{button,records,mode,actions});refreshMarks()
          return ()=>{markGroups.delete(id);refreshMarks()}
        }
        // A marker belongs to a particular note in a particular destination,
        // not to its displayed number (which can recur in another group).
        const openMessageEditors=new WeakMap()
        function editFromMark(note,button,mode,actions) {
          endInspection()
          const found=noteRange(note,button,mode!=='draft')
          const host=button.closest('[data-conversation-content]')
          if(!host || (!found && mode!=='sent')) return
          // A historical row remains editable from its pill if its source is not mounted.
          const sessionId=host.dataset.conversationSession
          const range=found?.range.getClientRects().length ? found.range : null
          if(range && mode==='sent') revealRange(found.source,range)
          const state={...note,sessionId,sourceId:range?found.source.dataset.conversationSession:sessionId,editing:true,mode,
            reselect:value=>actions.current.reselect(note,value),sourceRange:range,rect:(range||button).getBoundingClientRect(),anchor:range?anchorOf(note.id):null,
            commit:async value=>{
              if(!button.isConnected || !button.getClientRects().length || actions.current.locked) return false
              const current=actions.current.records.find(r=>r.id===note.id)
              if(!current || current.text!==note.text || current.comment!==note.comment) return false
              if(mode==='draft') {
                const input=inputFor(sessionId)
                return input && changeNotes(input,note.id,value,sessionId)
              }
              if(mode==='edit') {actions.current.update(note.id,value);return true}
              // Sent comments are part of a historical prompt: stage an edit,
              // never submit a prompt or retire later turns from the marker.
              const pencil=button.closest('[data-chat-node-key]')?.querySelector('[data-chat-extras-edit]')
              return openMessageEditors.get(pencil)?.(pencil,{note,value,state})
            }}
          if(mode==='sent') actions.current.close()
          show(state)
        }
        // On multi-line selections use the rightmost fragment of the first
        // line, including adjacent bold/link runs, not the last line's bottom.
        function markerRect(range) {
          const rects=[...range.getClientRects()].filter(r=>r.width>0 && r.height>0)
          const first=rects[0]
          if(!first) return null
          return rects.reduce((right,r)=>Math.abs(r.top-first.top)<5 && r.right>right.right ? r : right,first)
        }
        // Anchor to the top-right of the selected text. Never flip the
        // badge below the line. Prefer packing leftwards at a shared endpoint.
        const markSize=27, markGap=3
        const touches=(a,b)=>a.left<b.right+2 && a.right>b.left-2 && a.top<b.bottom+2 && a.bottom>b.top-2
        function markPosition(r,area,width,used,ink) {
          const stride=markSize+markGap
          const x=clamp(r.right-width/2,area.left+2,area.right-width-2)
          const top=Math.floor(r.top-markSize-2)
          if(top<area.top) return null
          function test(left,y) {
            left=Math.round(left)
            const box={left,top:y,right:left+width,bottom:y+markSize}
            if(left<area.left+1 || box.right>area.right-1 || y<area.top) return
            if(used.some(b=>touches(box,b)) || ink.some(b=>touches(box,b))) return
            return box
          }
          // In wrapped text the preceding line may occupy the whole row.
          // Use the nearest free upper margin rather than covering that line.
          for(let y=top;y>=Math.max(area.top,top-2*stride);y-=stride) {
            for(let dx=0;dx<area.right-area.left;dx+=stride) {
              const spot=test(x-dx,y)||(dx && test(x+dx,y))
              if(spot) return spot
            }
            const edge=test(area.right-width-3,y)||test(area.left+3,y)
            if(edge) return edge
          }
        }
        // Reserve only the missing vertical space at the start of a block.
        // This shifts the answer, not the text nodes or their saved offsets.
        // Remove the space as soon as the owning markers leave the layout.
        function markerBlock(range) {
          const el=range.startContainer.nodeType===1?range.startContainer:range.startContainer.parentElement
          const source=el?.closest('[data-text-interaction-source]')
          if(!source || source.hasAttribute('data-message-bubble')) return null
          const block=el.closest('p,li,h1,h2,h3,h4,h5,h6')
          return block && source.contains(block)?block:source
        }
        function reserveSpace(block,r,ink,spaces) {
          if(!block) return
          const box=block.getBoundingClientRect()
          const previous=spaces.get(block)?.extra||0
          if(r.top-box.top-previous>18) return
          const left=r.right-markSize*1.5-markGap, right=r.right+markSize*1.5+markGap
          let extra=0
          for(const other of ink) {
            if(other.bottom>r.top || other.right<left || other.left>right) continue
            extra=Math.max(extra,Math.ceil(other.bottom+markSize+6-r.top+previous))
          }
          if(extra<=previous || extra>markSize+6) return
          if(!previous) {
            const base=parseFloat(getComputedStyle(block).paddingTop)||0
            spaces.set(block,{base,extra})
          }
          const info=spaces.get(block)
          info.extra=extra
          block.style.setProperty('--ce-mark-padding',(info.base+extra)+'px')
          block.setAttribute('data-ce-mark-space','')
          return true
        }
        function visibleInk(root,area) {
          const rects=[]
          for(const el of root.querySelectorAll('[data-chat-node-key],[data-process-activity],.ce-edit,[data-message-attachments]')) {
            const box=el.getBoundingClientRect()
            if(!box.width || box.bottom<area.top || box.top>area.bottom) continue
            // Include process / thinking labels above the answer, not just
            // selectable Markdown. A number must not cover the previous line.
            if(el.checkVisibility?.({visibilityProperty:true,opacityProperty:true})===false) continue
            if(!el.hasAttribute('data-chat-node-key')) {rects.push(box);continue}
            const walker=document.createTreeWalker(el,NodeFilter.SHOW_TEXT), line=document.createRange()
            let node
            while((node=walker.nextNode())) {
              if(!node.data.trim() || node.parentElement.checkVisibility?.({visibilityProperty:true,opacityProperty:true})===false) continue
              line.selectNodeContents(node)
              for(const rect of line.getClientRects()) if(rect.width && rect.height) rects.push(rect)
            }
          }
          return rects
        }
        function MarkerLayer({t,editing}) {
          const [marks,setMarks]=React.useState([])
          React.useLayoutEffect(()=>{
            let frame=0,stop=null
            // Resolving historical selections may scan older chat turns. Reuse
            // ranges while scrolling; layout rects are always measured afresh.
            const ranges=new Map(),spaces=new Map()
            const stabilize=(block,fn)=>{
              const root=block?.closest('[data-conversation-content]'),scroll=root?.querySelector('[data-conversation-scroll]')
              const line=block?.isConnected && block.firstChild && document.createRange()
              if(!line||!scroll) return fn()
              line.selectNodeContents(block)
              const y=line.getBoundingClientRect().top
              const result=fn()
              const delta=line.getBoundingClientRect().top-y
              if(delta && y<scroll.getBoundingClientRect().bottom && scroll.scrollTop>0) scroll.scrollTop+=delta
              return result
            }
            const release=block=>stabilize(block,()=>{
              block.style.removeProperty('--ce-mark-padding')
              block.removeAttribute('data-ce-mark-space')
              spaces.delete(block)
            })
            const invalidate=changes=>{
              if(changes.some(c=>(c.target.nodeType===1?c.target:c.target.parentElement)?.closest('[data-conversation-scroll]'))) ranges.clear()
              // A sidebar may be mounted after a cross-chat note was added.
              for(const [r,found] of ranges) if(!found?.source.isConnected || !found.range.startContainer.isConnected) ranges.delete(r)
            }
            const place=()=>{
              frame=0
              const panes=new Map(), editors=new Map(),next=[],activeBlocks=new Set()
              let shifted=false
              const reviewing=new Set([...markGroups.values()].filter(g=>g.mode==='sent').map(g=>g.button.closest('[data-conversation-content]')))
              const groups=[...markGroups].sort(([,a],[,b])=>Number(crossesPanes(a.records[0].route))-Number(crossesPanes(b.records[0].route)))
              for(const [id,{button,records,mode,actions}] of groups) {
                if(!button.isConnected || !button.getClientRects().length || button.closest('[inert],[hidden],[data-ce-replaced]')) continue
                const pane=button.closest('[data-conversation-content]')
                if(!pane) continue
                if(!editors.has(pane)) editors.set(pane,activeEdit(pane))
                const editor=editors.get(pane)
                if(reviewing.has(pane) ? mode!=='sent' : editor && !editor.contains(button)) continue
                for(const note of records) {
                  if(!ranges.has(note)) ranges.set(note,noteRange(note,button,mode!=='draft'))
                  const found=ranges.get(note)
                  if(!found || !found.source.isConnected) continue
                  const {source,range}=found
                  const r=markerRect(range)
                  if(!r) continue
                  const block=markerBlock(range)
                  if(block) activeBlocks.add(block)
                  if(!panes.has(source)) panes.set(source,{area:bounds(source),used:[]})
                  const pane=panes.get(source),a=pane.area
                  if(r.bottom<a.top || r.top>a.bottom || r.right<a.left || r.left>a.right) continue
                  pane.ink ||= visibleInk(source,a)
                  if(!shifted && stabilize(block,()=>reserveSpace(block,r,pane.ink,spaces))) shifted=true
                  const width=Math.max(markSize,10+String(note.n).length*7)
                  const spot=markPosition(r,a,width,pane.used,pane.ink)
                  if(!spot) continue
                  pane.used.push(spot)
                  next.push({key:id+':'+note.id,note,button,mode,actions,x:spot.left,y:spot.top,width})
                }
              }
              for(const block of spaces.keys()) if(!activeBlocks.has(block)) {release(block);shifted=true}
              if(shifted) {queue();return}
              setMarks(prev=>prev.length===next.length && prev.every((m,i)=>m.key===next[i].key && m.note===next[i].note && m.x===next[i].x && m.y===next[i].y)?prev:next)
            }
            const queue=()=>{if(!frame) frame=requestAnimationFrame(place)}
            refreshMarks=()=>{
              ranges.clear()
              if(!markGroups.size) {stop?.();stop=null}
              else if(!stop) stop=watchLayout(document.body,queue,invalidate)
              queue()
            }
            refreshMarks()
            return ()=>{refreshMarks=()=>{};stop?.();cancelAnimationFrame(frame);for(const b of spaces.keys()) release(b)}
          },[])
          return bodyPortal(h(React.Fragment,null,marks.map(({key,note,button,mode,actions,x,y,width})=>{
            const side=sideOrigin(note), cross=crossesPanes(note.route)
            const route=t(side?'sideNotes':'mainNotes')+(cross?' → '+t(side?'mainNotes':'sideNotes'):'')
            const label=route+' '+note.n+' · '+(note.comment||note.text)
            // Use DSH's own non-interactive bubble. No native title: it
            // would duplicate the preview and include unrelated route text.
            const comment=note.comment?.trim()||''
            return h(Tooltip,{key,label:comment,disabled:!comment||editing,side:'top',gap:12,delayMs:200,maxWidth:280},
              h('button',{type:'button',className:'ce ce-mark',style:{left:x,top:y,width},
                'data-chat-extras-annotation-mark':note.n,'data-cross':cross||undefined,'data-mode':mode,'data-note-origin':side?'side':'main','data-route':note.route,
                'aria-label':t('editNote')+' · '+label,'aria-haspopup':'dialog',onClick:e=>{e.stopPropagation();editFromMark(note,button,mode,actions)}},note.n))
          })))
        }
        let endInspection = () => {}
        ctx.effect(()=>()=>endInspection(),'chat-extras: clear source inspection')
        function revealRange(source,range) {
          const area=bounds(source),rect=range.getBoundingClientRect()
          const scroll=source.querySelector('[data-conversation-scroll]')
          if(scroll && (rect.top<area.top+markSize+markGap+4 || rect.bottom>area.bottom-28)) {
            const offset=rect.top-area.top-Math.max(28,(area.bottom-area.top-rect.height)/2)
            // Smooth scrolling races the host's tail-follow reconciliation.
            scroll.scrollTop += offset
          }
        }
        function inspectNote(record,button,readOnly,historyGroup) {
          endInspection()
          const found=noteRange(record,button,readOnly)
          if(!found?.range.getClientRects().length) return false
          const {source,range}=found
          const owner=Symbol()
          highlight(owner,[range],sideOrigin(record))
          revealRange(source,range)
          const unregister=historyGroup && registerMarks(button,historyGroup.records,'sent',historyGroup.actions)
          const finish=()=>{
            unregister?.()
            clearTimeout(timer);highlight(owner,[])
            document.removeEventListener('pointerdown',outsideMark,true)
            document.removeEventListener('keydown',finish,true)
            endInspection=()=>{}
          }
          function outsideMark(e) {if(!e.target.closest?.('.ce-mark')) finish()}
          const timer=setTimeout(finish,4000)
          endInspection=finish
          // A marker needs to survive pointerdown until its click is received.
          document.addEventListener('pointerdown',outsideMark,true)
          document.addEventListener('keydown',finish,true)
          return true
        }
        function NotePanel({records, flags,toggle,reselect,trigger, close, edit, remove, t, locked, panelId, actions, readOnly=false, update}) {
          const [editing,setEditing]=React.useState(null)
          const [unavailable,setUnavailable]=React.useState(null)
          const [menu,setMenu]=React.useState(false)
          const [onlyOpen,setOnlyOpen]=React.useState(false)
          const remaining=records.filter(r=>!flags[r.reviewKey])
          const visible=onlyOpen?remaining:records
          function carry() {
            const id=trigger.current.closest('[data-conversation-content]').dataset.conversationSession
            const input=inputFor(id),draft=input?.draftSnapshot
            if(!draft || draft.command || !input.canInsertReferences() || input.state.getSnapshot().phase!=='plain') {
              input?.notify('error',t('busy'));return
            }
            const quotes=[...(draft.quotes||[])],anchors=[]
            let text=draft.text
            for(const r of remaining) {
              const uid=crypto.randomUUID(),raw=noteText(r.text,r.comment,r.route),encoded=format(raw)
              const anchor=r.anchor||anchorOf(r.id)
              const origin=r.sourceId||anchor?.sourceId||(r.route==='back'?sideTarget(mainId())?.id:r.route==='forward'?mainId():id)
              if(!origin) {input.notify('error',t('notFound'));return}
              if(anchor)anchors.push([uid,{...anchor,sourceId:origin}])
              quotes.push({offset:text.length,length:encoded.length,text:raw,
                summary:{body:r.text,label:r.comment,title:t('selected'),detail:'注释 · '+uid+' · '+r.route+' · '+origin}})
              text+=encoded+' '
            }
            input.setDraft({...draft,text,quotes})
            for(const [uid,anchor] of anchors)remember(uid,anchor,id)
            close();input.focus()
            announce({label:t('added')})
          }
          async function reveal(r) {
            const button=trigger.current
            if(await navigate(r,button,readOnly||!!update,readOnly?{records,actions}:null,t)) close()
            else setUnavailable(r.id)
          }
          const panel = React.useRef(null)
          React.useLayoutEffect(() => {
            const button = trigger.current, el = panel.current
            const root = button.closest('[data-conversation-content]')
            const place = () => {
              if (!button.isConnected || !button.getClientRects().length) { close(); return }
              const rect = button.getBoundingClientRect(), area = bounds(root)
              const above = rect.top - 13, below = innerHeight - rect.bottom - 13
              el.style.width = Math.min(385, Math.max(1,area.right-area.left-16)) + 'px'
              const desired = Math.min(321, el.firstElementChild.scrollHeight + 10)
              const down = below >= desired || below >= above || (readOnly && below>=130)
              el.style.maxHeight = Math.max(42,Math.min(321, down ? below : above)) + 'px'
              const left = readOnly && rect.left+rect.right > area.left+area.right ? rect.right-el.offsetWidth : rect.left
              el.style.left = clamp(left, area.left+8, area.right-el.offsetWidth-8) + 'px'
              el.style.top = clamp(down ? rect.bottom+5 : rect.top-el.offsetHeight-5, 8, innerHeight-el.offsetHeight-8) + 'px'
            }
            const stop = watchLayout(root,place)
            const dismiss = outside(panel,close,trigger)
            const resize = new ResizeObserver(place)
            resize.observe(el); resize.observe(button)
            return () => { stop(); dismiss(); resize.disconnect() }
          },[close,trigger])
          return bodyPortal(h('section',{
            ref:panel, id:panelId, className:'ce ce-panel',role:'dialog','aria-label':groupLabel(sideOrigin(records[0]),records.length,t),
            'data-chat-extras-annotation-list':'','data-note-origin':sideOrigin(records[0])?'side':'main','data-sent':readOnly||undefined,onKeyDown:e=>e.stopPropagation(),onClick:e=>e.stopPropagation(),
          }, h('div',{className:'ce-scroll',tabIndex:0,role:'region','aria-label':t('manage')},
            !visible.length && h('div',{className:'ce-empty'},t('allDone')),
            h('ol',null,visible.map(r=>h('li',{className:'ce-row',key:r.id,'data-done':flags[r.reviewKey]||undefined},
              h('span',{className:'ce-number','aria-hidden':true},r.n),
              h('div',{className:'ce-entry'},
                h(Preview,{value:r.text,lines:3,t,full:editing===r.id,className:'ce-details',label:t('locate'),onClick:()=>reveal(r)}),
                editing===r.id ? h('textarea',{className:'ce-local-comment',autoFocus:true,rows:1,'aria-label':t('editNote'),value:r.comment,
                  placeholder:t('commentPlaceholder'),onChange:e=>update(r.id,e.target.value),
                  onBlur:e=>{if(!e.relatedTarget?.closest('.ce-change-selection'))setEditing(null)},
                  onKeyDown:e=>{e.stopPropagation();if(e.key==='Enter'&&!e.shiftKey&&!e.nativeEvent.isComposing && e.keyCode!==229){e.preventDefault();setEditing(null)}}})
                  : h(Preview,{value:r.comment||t('commentPlaceholder'),lines:4,t,disabled:locked,
                    label:t('editNote'),className:r.comment?'ce-note-text':'ce-note-text ce-empty-note',
                    onClick:e=>update?setEditing(r.id):edit(r,e)}),
                unavailable===r.id && h('small',{role:'status'},t('notFound'))),
              h('div',{className:'ce-tools'},
                readOnly && h('label',{className:'ce-status',title:t(flags[r.reviewKey]?'reopen':'resolve')},
                  h('input',{type:'checkbox','aria-label':t(flags[r.reviewKey]?'reopen':'resolve')+' · '+r.n,
                    disabled:!r.reviewKey,checked:!!flags[r.reviewKey],onChange:()=>toggle(r)})),
                editing===r.id && h('button',{type:'button',className:'ce-change-selection',disabled:locked,
                  onMouseDown:e=>e.preventDefault(),onClick:()=>reselect(r)},t('reselect')),
                !readOnly && h('button',{type:'button',className:'ce-delete','aria-label':t('remove'),title:t('remove'),disabled:locked,onClick:()=>remove(r.id)},icon('trash-2',14)))))),
            readOnly ? h('div',{className:'ce-review-controls'},
              (menu||onlyOpen) && h('button',{type:'button',className:'ce-filter','aria-pressed':onlyOpen,
                onClick:()=>{setOnlyOpen(!onlyOpen);setMenu(false)}},onlyOpen?t('showAll'):t('remaining')+' · '+remaining.length),
              menu && h('button',{type:'button',className:'ce-carry',disabled:!remaining.length,onClick:carry},t('continueNotes')),
              h('button',{type:'button','aria-expanded':menu,'aria-label':t('more'),onClick:()=>setMenu(!menu)},icon('ellipsis',16)))
              : h('footer',null,h('button',{type:'button',disabled:locked,onClick:()=>remove(null)},t('clearGroup'))))))
        }
        // A surface replacement changes model input but DSH deliberately keeps
        // all events in its audit log. Filter only superseded chat turns, in this
        // exact session, including history loaded after scrolling or reconnect.
        function useEditedTurns(sessionId, card) {
          React.useLayoutEffect(()=>{
            const root=card?.closest('[data-conversation-content]')
            const feed=ctx.sessions.binding(sessionId)?.eventSource
            if(!root || !feed) return
            const cuts=new Map(), hidden=new Set()
            let observer
            const apply=()=>{
              const ranges = [...cuts.values()]
              for (const row of root.querySelectorAll('[data-chat-turn],[data-chat-node-key]')) {
                const turn=Number(row.dataset.chatTurn)
                const hide=cuts.has(row.dataset.chatNodeKey) || ranges.some(c=>turn>=c.from && turn<=c.through)
                if(hide) {row.setAttribute('data-ce-replaced','');hidden.add(row)}
                else if(hidden.delete(row)) row.removeAttribute('data-ce-replaced')
              }
              for(const row of hidden) if(!row.isConnected) hidden.delete(row)
            }
            function refresh(full=false) {
              const snapshot=feed.getSnapshot(), change=snapshot.change
              if(!full && change.kind==='settle-assistant') return
              const entries=full || change.kind==='replace' ? snapshot.entries : change.entries
              let changed=false
              for (const entry of entries || []) {
                const event=entry.event
                if(event?.type!=='developer/message' || event.surfaceOp?.op!=='replace') continue
                const {id,source}=event.data.message
                if(source.kind!=='chat-extras-edit' || !Number.isSafeInteger(source.from) || !Number.isSafeInteger(source.through)) continue
                if(source.nextId) {
                  const key=sessionId+':'
                  for(const [draft,buffer] of editDrafts) {
                    if(draft.startsWith(key) && buffer.turn>=source.from && buffer.turn<=source.through) editDrafts.delete(draft)
                  }
                }
                cuts.set('17:developer-message'+id,source);changed=true
              }
              if (!changed) return
              if(!observer) {
                observer=new MutationObserver(changes=>{
                  if(changes.some(m=>m.type==='attributes' || [...m.addedNodes].some(n=>n.nodeType===1 &&
                    (n.matches('[data-chat-turn],[data-chat-node-key]') || n.querySelector('[data-chat-turn],[data-chat-node-key]'))))) apply()
                })
                observer.observe(root,{subtree:true,childList:true,attributes:true,attributeFilter:['data-chat-turn','data-chat-node-key']})
              }
              apply()
            }
            const stop=feed.subscribe(()=>refresh())
            refresh(true)
            return ()=>{stop();observer?.disconnect();for(const el of hidden)el.removeAttribute('data-ce-replaced')}
          },[sessionId,card])
        }
        function SideNewButton({sessionId,t}) {
          const ref=React.useRef(null)
          const [side,setSide]=React.useState(false)
          React.useLayoutEffect(()=>{setSide(isSide(ref.current?.closest('[data-conversation-content]')))},[sessionId])
          return h(React.Fragment,null,h('span',{hidden:true,ref}),side && h(Tooltip,{label:t('newSide'),side:'top'},
            h('button',{type:'button',className:'ce ce-new-side','aria-label':t('newSide'),onClick:()=>newSide(sessionId)},
              h(IconNewChatOutlineRegular,{size:16}))))
        }
        function AnnotationList({sessionId,t}) {
          const input=inputFor(sessionId)
          return input ? h(DraftNotes,{key:sessionId,input,sessionId,t}) : null
        }
        function DraftNotes({input,sessionId,t}) {
          const host=React.useRef(null)
          const state=React.useSyncExternalStore(fn=>input.state.subscribe(fn),()=>input.state.getSnapshot())
          const [card,setCard]=React.useState(null)
          const embedded=isSide(card?.closest('[data-conversation-content]'))
          const draft=React.useMemo(()=>noteDraft(input,sessionId,embedded),[input,sessionId,embedded,state.draftRev])
          const records=React.useMemo(()=>notes(draft),[draft])
          useReadingPosition(sessionId,card,embedded)
          React.useEffect(()=>{if(records.length) hydrate(records.map(r=>'dsh.note.'+r.id),sessionId).then(()=>refreshMarks())},[records])
          useEditedTurns(sessionId,card)
          useSentLocations(sessionId,input)
          React.useEffect(()=>{reconcileSession(sessionId)},[sessionId])
          React.useLayoutEffect(()=>{setCard(host.current.closest('[data-composer-card]'))},[])
          React.useLayoutEffect(()=>{
            if(!card || !records.length) return
            // Only hide our own inline decorators. Ordinary quotes remain native.
            const editor=card.querySelector('[data-composer-input]')
            if(!editor) return
            const sync=()=>{
              const nodes=editor.querySelectorAll('[data-composer-quote]')
              nodes.forEach((el,i)=>el.toggleAttribute('data-ce-note',nodes.length===draft.quotes.length && !!markId(draft.quotes[i])))
            }
            const observer=new MutationObserver(sync);observer.observe(editor,{childList:true,subtree:true});sync()
            return ()=>{observer.disconnect();editor.querySelectorAll('[data-ce-note]').forEach(el=>el.removeAttribute('data-ce-note'))}
          },[card,draft,records])
          React.useEffect(()=>()=>{ if(pending?.sessionId===sessionId) show(null) },[sessionId])
          function edit(note,e,reselect) {
            const rect=e.currentTarget.getBoundingClientRect()
            show({...note,sessionId,rect,editing:true,reselect:value=>reselect(note,value),anchor:anchorOf(note.id)})
          }
          function remove(id) {
            const old=input.draftSnapshot
            if(!changeNotes(input,id,undefined,sessionId)) {input.notify('error',t('busy'));return}
            for(const r of records)if(id instanceof Set?id.has(r.id):id===r.id)retireDraft(sessionId,r.id)
            const rev=input.state.getSnapshot().draftRev
            announce({label:t('deleted'),action:t('undo'),run:()=>{
              if(inputFor(sessionId)!==input || input.state.getSnapshot().phase!=='plain' || input.state.getSnapshot().draftRev!==rev)
                return inputFor(sessionId)?.notify('error',t('changed'))
              input.setDraft(old)
            }})
          }
          return h(React.Fragment,null,h('span',{hidden:true,ref:host}),card && records.length>0 && createPortal(
            h('div',{className:'ce ce-strip',onMouseDown:e=>e.stopPropagation(),onPointerDown:e=>e.stopPropagation()},
              h(NoteGroups,{records,t,mode:'draft',locked:state.phase!=='plain',edit,remove})),card))
        }
        // Keep original boundaries, whitespace and source indexes. Never flatten
        // mixed messages into the text shown in the textarea.
        function editFields(target) {
          const texts=target.parts.filter(p=>p.type==='text').map(p=>p.text)
          if(!texts.length) texts.push('')
          const fields=[], annotated=[]
          texts.forEach((text,block)=>{
            let cursor=0, gap=''
            function add(kind,raw,value,record) {
              const part={block,key:fields.length,kind,raw,value,initial:value,gap,record,first:fields.at(-1)?.block!==block}
              fields.push(part);gap=''
              if(record) annotated.push(part)
            }
            function plain(raw,final) {
              if(!raw.trim() && (cursor || !final)) {gap+=raw;return}
              const leading=cursor ? raw.match(/^(?:\r?\n)*/)[0] : ''
              const rest=raw.slice(leading.length)
              const trailing=final?'':rest.match(/(?:\r?\n)*$/)[0]
              const body=rest.slice(0,rest.length-trailing.length)
              gap+=leading
              add('text',body,body)
              gap=trailing
            }
            const noteAt=new Map(parseNotes(text).map(span=>[span.start,span.record]))
            for(const m of quoteRuns(text)) {
              plain(text.slice(cursor,m.index),false)
              const record=noteAt.get(m.index)
              if(record) add('note',m[0],record.comment,record)
              else add('quote',m[0],m[0].replace(/^ {0,3}>[ \t]?/gm,'').replace(/\r\n/g,'\n'))
              cursor=m.index+m[0].length
            }
            plain(text.slice(cursor),true)
            if(gap) fields.at(-1).suffix=gap
          })
          if(fields.at(-1)?.kind!=='text') fields.push({block:texts.length-1,key:fields.length,kind:'text',gap:'\n\n',raw:'',initial:'',value:''})
          const located=sentRecords(target.button,annotated.map((f,i)=>({...f.record,id:'sent-'+(i+1)})),target.baseId)
          annotated.forEach((f,i)=>{f.record=located[i]})
          return fields
        }
        function editTexts(fields) {
          const texts=Array(fields.at(-1).block+1).fill('')
          for(const f of fields) {
            if(f.removed || (!f.value && f.kind!=='note' && !f.raw)) continue
            const raw=!f.reselected && f.value===f.initial ? f.raw : f.kind==='note' ? format(noteText(f.record.text,f.value,f.record.route))
              : f.kind==='quote' && f.value ? format(f.value) : f.value
            if(!raw) continue
            texts[f.block]+=(texts[f.block]||f.first?f.gap:'')+raw+(f.suffix||'')
          }
          return texts
        }
        // File selection stays local to this edit until Send. No native composer
        // state, upload queue, or draft is borrowed from either conversation.
        function editFile(file) {
          const type=/^image\/(png|jpeg|gif|webp)$/.test(file.type)?'image':'file'
          return {type,file,attachment:{name:file.name,bytes:file.size}}
        }
        function useEditIntake(box,field,sessionId,submitting,t,setError,initial) {
          const [added,setAdded]=React.useState(()=>initial||[])
          const picker=React.useRef(null),rail=React.useRef(null)
          const controller=React.useRef(null)
          const [progress,setProgress]=React.useState('')
          const refocus=React.useCallback(()=>field.current?.focus({preventScroll:true}),[field])
          const add=React.useCallback(files=>{
            if(submitting.current || !files.length) return
            const items=files.map(file=>({key:'local-'+crypto.randomUUID(),part:editFile(file)}))
            setAdded(prev=>prev.concat(items));setError('');refocus()
          },[refocus,submitting,setError])
          React.useLayoutEffect(()=>{
            if(added.length && rail.current) rail.current.scrollLeft=rail.current.scrollWidth
          },[added])
          React.useEffect(()=>()=>controller.current?.abort(),[])
          React.useEffect(()=>{
            const editor=box.current
            const transfer=e=>e.clipboardData||e.dataTransfer
            const filesOnly=dt=>dt && (dt.types.includes('Files') || dt.types.includes('application/x-dsh-file') || dt.files.length)
            const clear=()=>editor.removeAttribute('data-drop')
            function leave(e) { if(!editor.contains(e.relatedTarget)) clear() }
            function intake(e) {
              const dt=transfer(e)
              if(!filesOnly(dt)) return // keep native text selection, text paste and IME
              e.preventDefault();e.stopPropagation()
              if(e.type==='dragenter'||e.type==='dragover') {
                dt.dropEffect=submitting.current?'none':'copy'
                if(!submitting.current) editor.setAttribute('data-drop','')
                return
              }
              clear()
              if(submitting.current) return
              const items=Array.from(dt.items||[]).filter(item=>item.kind==='file')
              if(items.some(item=>item.webkitGetAsEntry?.()?.isDirectory)) {setError(t('directory'));return}
              const image=dt.types.includes('application/x-dsh-file') ? ctx.get('fileDrag')?.read(dt) : null
              const files=image?[image]:dt.files.length?Array.from(dt.files):items.map(i=>i.getAsFile()).filter(Boolean)
              if(files.length) add(files)
              else setError(t('fileUnavailable'))
            }
            // The native drop mask is started by document-level dragenter,
            // often before the pointer reaches the edit. Leave ordinary drop
            // and paste outside this box entirely with DSH.
            function enter(e) {
              if(e.target.closest?.('.ce-edit')) return
              if(!filesOnly(e.dataTransfer) || !editor.getClientRects().length || editor.contains(e.target)) return
              if(e.target===document.body || e.target===document.documentElement || editor.closest('[data-conversation-content]')?.contains(e.target)) {
                if(!e.target.closest?.('[data-composer-card]')) {e.preventDefault();e.stopPropagation()}
              }
            }
            const types=['dragenter','dragover','drop','paste']
            for(const name of types) editor.addEventListener(name,intake,true)
            editor.addEventListener('dragleave',leave,true)
            window.addEventListener('dragenter',enter,true)
            window.addEventListener('dragend',clear,true)
            window.addEventListener('drop',clear,true)
            return ()=>{
              for(const name of types) editor.removeEventListener(name,intake,true)
              editor.removeEventListener('dragleave',leave,true)
              window.removeEventListener('dragenter',enter,true)
              window.removeEventListener('dragend',clear,true)
              window.removeEventListener('drop',clear,true)
            }
          },[add,box,submitting,t,setError])
          async function upload() {
            if(!added.length) return []
            const task=new AbortController(), receipts=[]
            controller.current=task
            const uploads=ctx.get('fileUpload')
            try {
              for(const {part} of added) {
                const file=part.file
                setProgress(t('uploading')+' '+(receipts.length+1)+'/'+added.length)
                const response=part.type==='image'
                  ? await uploads.uploadImage(sessionId,file,file.type,file.name||undefined,task.signal)
                  : await uploads.upload(sessionId,file,file.name||undefined,task.signal)
                task.signal.throwIfAborted()
                if(!response.ok || !response.value?.receiptId) {setError(file.name+' · '+(response.error?.message||t('uploadFailed')));return null}
                receipts.push(response.value.receiptId)
              }
              return receipts
            } catch {
              if(!task.signal.aborted) setError(t('uploadFailed'))
              return null
            } finally {controller.current=null;setProgress('')}
          }
          function remove(key) {
            setAdded(prev=>prev.filter(x=>x.key!==key));setError('');refocus()
          }
          return {added,setAdded,add,remove,picker,rail,progress,upload,abort:()=>controller.current?.abort(),refocus}
        }

        function EditAttachment({part,sessionId,remove,busy,t}) {
          const a=part.attachment, image=part.type==='image', name=a.name || t('image')
          const [url,setUrl]=React.useState(()=>image && !part.file ? ctx.uiConversation.peekImageUrl?.(sessionId,a) : null)
          React.useEffect(()=>{
            if(!image) return
            if(part.file) {
              const src=URL.createObjectURL(part.file)
              setUrl(src)
              return ()=>URL.revokeObjectURL(src)
            }
            const cached=ctx.uiConversation.peekImageUrl?.(sessionId,a)
            if(cached) {setUrl(cached);return}
            let live=true
            ctx.uiConversation.imageUrl(sessionId,a).then(src=>{if(live)setUrl(src)}).catch(()=>{})
            return ()=>{live=false}
          },[image,sessionId,a,part.file])
          const meta=[image && a.width?`${a.width} × ${a.height}`:fileExtension(name).toUpperCase().slice(0,8),fileSizeText(a.bytes)].filter(Boolean).join(' · ')
          return h('div',{className:'ce-attachment','data-kind':part.type,title:name+' · '+meta},
            image && url ? h('img',{src:url,alt:name,draggable:false}) : h(React.Fragment,null,
              h(FileTypeIcon,{path:name,size:26}),h('span',null,h('b',null,name),h('small',null,meta))),
            h('button',{type:'button',disabled:busy,'aria-label':t('remove')+' '+name,onClick:remove},icon('x',12)))
        }
        // Revisions stay on the same session; no file rewind and no draft replacement.
        // Keep unsubmitted edits (including File objects) in this plugin instance.
        // Never serialize private files, DOM nodes or upload receipts to disk.
        const editDrafts=new Map()
        ctx.effect(()=>()=>editDrafts.clear(),'chat-extras: release local edit buffers')
        // A replacement advances the live message. Its content may have been
        // drafted from any earlier revision, without changing that revision.
        function VersionSwitcher({count,index,onPick,busy,t}) {
          if(!count) return null
          const arrow=(older,idx)=>h('button',{type:'button',className:'ce-history',
            disabled:busy||idx<0||idx>=count,'aria-label':t(older?'older':'newer'),
            onClick:()=>onPick(idx)},
            h('svg',{width:14,height:14,viewBox:'0 0 16 16',fill:'none',stroke:'currentColor',strokeWidth:1.65},
              h('path',{d:older?'M10 3L5 8l5 5':'M6 3l5 5-5 5'})))
          if(index>=0) return h('span',{className:'ce-pager'},
            arrow(true,index+1),h('span',null,(count-index)+'/'+count),arrow(false,index-1))
          return h('button',{type:'button',disabled:busy,className:'ce-history','aria-label':t('history'),onClick:()=>onPick(0)},
            h('svg',{width:17,height:17,viewBox:'0 0 24 24',fill:'none',stroke:'currentColor',strokeWidth:1.7,strokeLinecap:'round',strokeLinejoin:'round','aria-hidden':true},
              h('path',{d:'M3 11a9 9 0 1 1 2.5 7M3 5v6h6m3-4v5l3 2'})))
        }
        // Only metadata crosses a reload. Do not put content, file names or receipts
        // for uploads into browser storage. A query is safe; never replay a POST.
        const uncertainEdits=new Map(), checks=new Map()
        const receiptKey=key=>'dsh.chat-extras.pending:'+key
        function recallEdit(key) {
          if(uncertainEdits.has(key))return uncertainEdits.get(key)
          try{
            const op=JSON.parse(sessionStorage.getItem(receiptKey(key)))
            if(op && key===op.sessionId+':'+op.messageId && typeof op.operationId==='string'){
              uncertainEdits.set(key,op)
              return op
            }
          }catch{}
          return null
        }
        function trackEdit(key,op) {
          uncertainEdits.set(key,op)
          try{sessionStorage.setItem(receiptKey(key),JSON.stringify(op))}catch{}
        }
        function forgetEdit(key,op) {
          if(recallEdit(key)?.operationId!==op.operationId)return
          uncertainEdits.delete(key)
          try{sessionStorage.removeItem(receiptKey(key))}catch{}
        }
        async function checkEdit(key,op) {
          if(checks.has(op.operationId))return checks.get(op.operationId)
          const check=(async()=>{
            let misses=0
            for(const delay of [0,300,800,1600]){
              if(delay)await new Promise(r=>setTimeout(r,delay))
              try{
                const response=await fetch('/chat-extras/api/edit-status?'+new URLSearchParams(op),
                  {cache:'no-store',signal:AbortSignal.timeout(3500)})
                if(!response.ok)continue
                const result=await response.json()
                if(result.ok && result.sessionId===op.sessionId && result.messageId){
                  forgetEdit(key,op)
                  return result
                }
                if(result.error==='not-seen'){
                  if(++misses<3)continue
                }else if(['pending','unknown'].includes(result.error)){misses=0;continue}
                if(result.ok===false && result.error){
                  forgetEdit(key,op)
                  return result
                }
              }catch{}
            }
            return {ok:false,error:'unknown'}
          })()
          checks.set(op.operationId,check)
          try{return await check}finally{checks.delete(op.operationId)}
        }
        // Restore unresolved request IDs even if the old row is no longer visible
        // after a reload. Only check a session that the user has actually opened.
        function reconcileSession(sessionId) {
          let keys=[]
          try{keys=Object.keys(sessionStorage).filter(k=>k.startsWith(receiptKey(sessionId+':')))}catch{}
          for(const name of keys) {
            const key=name.slice(receiptKey('').length)
            if(uncertainEdits.has(key))continue
            const op=recallEdit(key)
            if(!op || op.sessionId!==sessionId)continue
            checkEdit(key,op).then(result=>{
              if(result.ok)editDrafts.delete(key)
            })
          }
        }
        function makeHistory(target) {
          const cache=new Map()
          async function read(index){
            if(index===-1)return {messageId:target.messageId,parts:target.original}
            if(index<0 || index>=target.historyCount)throw Error('invalid version')
            const params=new URLSearchParams({sessionId:target.sessionId,messageId:target.messageId,revision:target.revision,index})
            const res=await fetch('/chat-extras/api/version?'+params,{signal:AbortSignal.timeout(9000)})
            const result=await res.json()
            if(!res.ok||!result.ok||!Array.isArray(result.version?.parts))throw Error(result.error||'invalid version')
            return result.version
          }
          return index=>{
            const job=cache.get(index)||read(index)
            cache.delete(index);cache.set(index,job)
            if(cache.size>3)cache.delete(cache.keys().next().value)
            job.catch(()=>{if(cache.get(index)===job)cache.delete(index)})
            return job
          }
        }
        function EditAction({sessionId,messageId,t}) {
          const draftKey=sessionId+':'+messageId
          const resumed=React.useRef(null)
          const [target,setTarget]=React.useState(null)
          const [busy,setBusy]=React.useState(false)
          const pencil=React.useRef(null)
          React.useLayoutEffect(()=>{
            const button=pencil.current
            if(!button) return
            openMessageEditors.set(button,begin)
            return ()=>{openMessageEditors.delete(button)}
          })
          React.useEffect(()=>{
            if(resumed.current===draftKey || !pencil.current || target) return
            resumed.current=draftKey
            if(editDrafts.has(draftKey)) begin(pencil.current)
          },[draftKey,target])
          async function begin(button,change) {
            if(busy || target) return false
            const row=button.closest('[data-chat-node-key][data-chat-flow-kind="user"]')
            if(!row?.querySelector(':scope > [data-slot="conversation.chat.node"]')) {
              inputFor(sessionId)?.notify('error',t('cannotEdit'));return
            }
            const key=row.dataset.chatNodeKey
            setBusy(true)
            try {
              const response=await fetch('/chat-extras/api/candidates?sessionId='+encodeURIComponent(sessionId)+'&messageId='+encodeURIComponent(messageId))
              const data=await response.json()
              if(!button.isConnected || !row.contains(button) || row.dataset.chatNodeKey!==key) return
              const item=data.candidates?.find(c=>c.messageId===messageId)
              if(!item?.editable || !Array.isArray(item.parts)) {
                if(!change) inputFor(sessionId)?.notify('error',t('cannotEdit'))
                return false
              }
              const saved=editDrafts.get(draftKey)

              const next={...item,draftKey,original:item.parts,revision:data.revision,sessionId,row,button,canAttach:data.editUploads===true}
              next.history=makeHistory(next)
              next.baseId=messageId
              if(saved) {
                const base=await next.history(saved.historyIndex)
                if(base.messageId!==saved.baseId)return false
                Object.assign(next,saved,{parts:base.parts,resumed:true})
              }
              await hydrate([sentKey(sessionId,next.baseId)],sessionId)
              if(!button.isConnected || row.dataset.chatNodeKey!==key) return false
              if(change) {
                if(!change.replacement && pending!==change.state) return false
                const fields=structuredClone(next.fields||editFields(next))
                const match=fields.find(f=>f.record?.id===change.note.id)
                if(!match || match.record.text!==change.note.text || match.value!==change.note.comment) return false
                match.value=change.value
                if(change.replacement) {match.record={...match.record,...change.replacement};match.reselected=true}
                next.fields=fields
              }
              setTarget(next)
              return true
            } catch { inputFor(sessionId)?.notify('error',t('cannotEdit')) }
            finally { setBusy(false) }
          }
          function cancel() {
            const button=target.button
            editDrafts.delete(target.draftKey)
            setTarget(null)
            requestAnimationFrame(()=>button.focus({preventScroll:true}))
          }
          // Render beside the original slot in the measured chat flow. Hiding
          // the slot keeps DSH's mounted message, action state and anchors intact.
          return h(React.Fragment,null,
            h(Tooltip,{label:t('editMessage'),side:'top',gap:3},h('button',{type:'button',ref:pencil,className:'ce ce-pencil','data-chat-extras-edit':'','aria-label':t('editMessage'),disabled:busy,onClick:e=>begin(e.currentTarget)},icon('pencil',14))),
            target && target.sessionId===sessionId && target.messageId===messageId && createPortal(
              h(EditMessage,{sessionId,target,t,cancel,close:()=>setTarget(null)}),target.row))
        }
        function EditMessage({sessionId,target,t,cancel,close}) {
          const [fields,setFields]=React.useState(()=>target.fields||editFields(target))
          const [removed,setRemoved]=React.useState(()=>target.removed||[])
          const [baseId,setBaseId]=React.useState(target.baseId)
          const drafts=React.useRef(target.drafts || new Map())
          const switching=React.useRef(false)
          const [historyIndex,setHistoryIndex]=React.useState(target.historyIndex??-1)
          const [parts,setParts]=React.useState(target.parts)
          const [uncertain,setUncertain]=React.useState(()=>!!recallEdit(target.draftKey))
          const attachments=parts.map((part,index)=>({part,index})).filter(({part,index})=>part.type!=='text'&&!removed.includes(index))
          const records=fields.filter(f=>f.kind==='note'&&!f.removed).map((f,i)=>({...f.record,n:i+1,comment:f.value}))
          const body=fields.filter(f=>f.kind!=='note')
          const texts=editTexts(fields)
          const setValue=(key,value)=>setFields(fs=>fs.map(f=>f.key===key?{...f,value}:f))
          const [busy,setBusy]=React.useState(false), [error,setError]=React.useState('')
          const field=React.useRef(null), submitting=React.useRef(false), box=React.useRef(null)
          const intake=useEditIntake(box,field,sessionId,submitting,t,setError,target.added)
          const active=React.useRef(true)
          React.useLayoutEffect(()=>{active.current=true;return ()=>{
            active.current=false
            if(flash?.owner===target.draftKey) announce(null)
          }},[target.draftKey])
          React.useLayoutEffect(()=>{
            if(!active.current) return
            const buffer={baseId,historyIndex,fields,removed,added:intake.added}
            const dirty=removed.length || intake.added.length || fields.some(f=>f.removed||f.reselected||f.initial!==f.value)
            if(dirty || historyIndex===-1) drafts.current.set(baseId,buffer)
            else drafts.current.delete(baseId)
            editDrafts.set(target.draftKey,{turn:target.turn,...buffer,drafts:drafts.current})
          },[baseId,historyIndex,fields,removed,intake.added,target])
          function discard(ids) {
            const keys=new Set(fields.filter(f=>!f.removed && f.record && (ids instanceof Set?ids.has(f.record.id):ids===f.record.id)).map(f=>f.key))
            setFields(fs=>fs.map(f=>keys.has(f.key)?{...f,removed:true}:f))
            const base=baseId
            announce({owner:target.draftKey,label:t('deleted'),action:t('undo'),run:()=>{
              if(active.current && editDrafts.get(target.draftKey)?.baseId===base && !submitting.current)
                setFields(fs=>fs.map(f=>keys.has(f.key)?{...f,removed:false}:f))
            }})
          }
          async function pick(index) {
            if(switching.current || submitting.current || index===historyIndex) return
            switching.current=true;setBusy(true)
            try {
              const v=await target.history(index)
              const saved=drafts.current.get(v.messageId)
              if(!saved) await hydrate([sentKey(sessionId,v.messageId)],sessionId)
              if(!active.current) return
              const fields=saved?.fields??editFields({...target,parts:v.parts,baseId:v.messageId})
              if(flash?.owner===target.draftKey || flash?.replace) announce(null)
              setFields(fields);setParts(v.parts);setBaseId(v.messageId);setHistoryIndex(index);setRemoved(saved?.removed||[])
              const adjacent=index+(index>historyIndex?1:-1)
              if(index>=0 && adjacent>=0 && adjacent<target.historyCount)target.history(adjacent).catch(()=>{})
              intake.setAdded(saved?.added||[]);setError('')
              requestAnimationFrame(()=>{if(active.current)intake.refocus()})
            } catch(e){if(active.current)setError(t(e.message==='stale'?'stale':'cannotEdit'))}
            finally {switching.current=false;setBusy(false)}
          }
          const exit=()=>historyIndex<0?cancel():pick(-1)
          const hasFiles=attachments.length+intake.added.length>0
          const canSend=hasFiles || texts.some(v=>v.trim())
          React.useLayoutEffect(()=>{
            const el=field.current
            if(target.resumed) return
            el.focus({preventScroll:true})
            el.setSelectionRange(el.value.length,el.value.length)
            el.scrollTop=el.scrollHeight
            el.parentElement.scrollTop=el.parentElement.scrollHeight
            const root=el.closest('[data-conversation-content]')
            const scroll=root?.querySelector('[data-conversation-scroll]')
            if(!scroll) return
            let frame=0, firstLayout=true
            const reveal=()=>{
              if(!target.row.contains(document.activeElement)) return
              const box=target.row.getBoundingClientRect(), area=bounds(root)
              // On entry, include nearby sources above the editor if both fit.
              // Never move the other chat or pull the user back while typing.
              if(firstLayout) {
                firstLayout=false
                let top=box.top
                for(const record of records) {
                  const found=noteRange(record,el,true)
                  if(found?.source!==root) continue
                  const last=markerRect(found.range)
                  if(!last) continue
                  const y=last.top-markSize-markGap
                  if(y<top && box.bottom-y<=area.bottom-area.top-16) top=y
                }
                if(top<box.top && top<area.top+8) {scroll.scrollTop+=top-area.top-8;return}
              }
              // Keep nearby replies visible; only scroll if the editor is clipped.
              if(box.top<area.top+8 || box.height>area.bottom-area.top-16) scroll.scrollTop+=box.top-area.top-8
              else if(box.bottom>area.bottom-8) scroll.scrollTop+=box.bottom-area.bottom+8
            }
            // Only follow editor resizes, never ordinary reading/scrolling.
            const observer=new ResizeObserver(()=>{
              cancelAnimationFrame(frame)
              frame=requestAnimationFrame(reveal)
            })
            observer.observe(target.row)
            return ()=>{observer.disconnect();cancelAnimationFrame(frame)}
          },[target])
          function onKeyDown(e) {
            e.stopPropagation()
            if(e.nativeEvent.isComposing || e.keyCode===229) return
            if(submitting.current) {if(e.key==='Escape') intake.abort();return}
            if(e.key==='Escape') {e.preventDefault();exit()}
            else if(e.target.tagName==='TEXTAREA' && (e.ctrlKey||e.metaKey) && e.key==='Enter') {e.preventDefault();send()}
          }
          function finish(result) {
            if(result.ok) {
              editDrafts.delete(target.draftKey)
              if(active.current)close()
              return
            }
            if(!active.current)return
            const unknown=result.error==='unknown'
            setUncertain(unknown)
            const key={busy:'editingBusy',stale:'stale',imageModel:'imageModel',upload:'uploadFailed',
              attachment:'uploadFailed',unknown:'unknownResult','not-seen':'notSeen'}[result.error]
            setError(result.detail || t(key||'editFailed'))
          }
          async function verify(op) {
            if(active.current)setError(t('checking'))
            finish(await checkEdit(target.draftKey,op))
          }
          React.useEffect(()=>{
            const online=()=>{if(recallEdit(target.draftKey))send()}
            online()
            window.addEventListener('online',online)
            return ()=>window.removeEventListener('online',online)
          },[target])
          async function send() {
            const key=target.draftKey,prior=recallEdit(key)
            if(switching.current || submitting.current || (!prior && !canSend))return
            if(!prior && intake.added.length && !target.canAttach){setError(t('restartForFiles'));return}
            submitting.current=true;setBusy(true);setError('')
            try {
              if(prior){await verify(prior);return}
              const receipts=await intake.upload()
              if(!receipts || !active.current)return
              const op={sessionId,messageId:target.messageId,operationId:crypto.randomUUID(),revision:target.revision}
              const body=JSON.stringify({...op,baseId,positions:locations(records),seq:target.seq,texts,removed,receipts})
              trackEdit(key,op)
              let result
              try{
                const response=await fetch('/chat-extras/api/edit',{method:'POST',headers:{'content-type':'application/json'},
                  body,signal:AbortSignal.timeout(15000)})
                result=await response.json()
                if(response.status>=500 || typeof result?.ok!=='boolean' || ['pending','unknown'].includes(result.error) ||
                   (result.ok && (!result.messageId||result.sessionId!==sessionId)))throw Error('No conclusive receipt')
              }catch{await verify(op);return}
              forgetEdit(key,op)
              finish(result)
            }finally{submitting.current=false;if(active.current)setBusy(false)}
          }
          return h('div',{ref:box,className:'ce ce-edit','data-text-interaction-exclude':'',role:'group','aria-label':t('editMessage'),'aria-busy':busy,
              onFocusCapture:e=>focusEdit(e.currentTarget),onPointerDownCapture:e=>focusEdit(e.currentTarget),
              onKeyDown,onClick:e=>{e.stopPropagation();if(e.target===box.current || e.target.tagName==='FOOTER') intake.refocus()},onPointerDown:e=>e.stopPropagation()},
            h('input',{type:'file',hidden:true,multiple:true,disabled:busy,key:'file:'+baseId,ref:intake.picker,onChange:e=>{
              intake.add(Array.from(e.currentTarget.files));e.currentTarget.value=''
            }}),
            hasFiles && h('div',{ref:intake.rail,className:'ce-assets'},
              attachments.map(({part,index})=>h(EditAttachment,{key:baseId+index,part,sessionId,t,busy,
                remove:()=>{setRemoved(old=>[...old,index]);setError('');intake.refocus()}})),
              intake.added.map(({key,part})=>h(EditAttachment,{key,part,sessionId,t,busy,remove:()=>intake.remove(key)}))),
            records.length>0 && h('div',{key:'notes:'+baseId,className:'ce-edit-notes'},h(NoteGroups,{records,t,mode:'edit',locked:busy,
              remove:discard,
              replace:(id,next)=>setFields(fs=>fs.map(f=>f.record?.id===id?{...f,reselected:true,record:{...f.record,...next}}:f)),
              update:(id,value)=>setFields(fs=>fs.map(f=>f.record?.id===id?{...f,value}:f))})),
            h('div',{key:'body:'+baseId,className:'ce-edit-fields'},body.map(f=>h('textarea',{
              ref:f===body.at(-1)?field:undefined,key:f.key,rows:1,readOnly:busy,value:f.value,
              className:f.kind==='quote'?'ce-edit-quote':'ce-edit-text',
              'aria-label':t(f.kind==='quote'?'quote':'editMessage'),placeholder:t(f.kind==='quote'?'quote':'body'),
              onChange:e=>setValue(f.key,e.target.value)}))),
            historyIndex<0 && target.historyCount>0 && ['error','aborted','blocked'].includes(target.outcome) && h('small',null,t('failedTurn')),
            error && h('p',{role:'alert'},error),
            h('footer',null,
              h('button',{type:'button',className:'ce-attach',disabled:busy,'aria-label':t('attach'),title:t('attach'),
                onClick:()=>intake.picker.current.click()},h(IconPaperclipOutlineRegular,{size:18})),
              h('small',{'aria-live':'polite',className:'ce-controls'},intake.progress || h(React.Fragment,null,
                h(VersionSwitcher,{count:target.historyCount,index:historyIndex,onPick:pick,busy,t}),
                target.impactCount>0 && h('span',{className:'ce-impact'},t('affected').replace('{n}',target.impactCount)))),
              h('button',{type:'button',disabled:busy&&!intake.progress,onClick:busy?intake.abort:exit},t(!busy&&historyIndex>=0?'backToEdit':'cancel')),
              h('button',{type:'button',className:'ce-primary',title:t('editHint'),'aria-description':t('editHint'),'aria-keyshortcuts':'Meta+Enter Control+Enter',disabled:busy||(!uncertain&&!canSend),onClick:send},t(uncertain?'verify':'resend'))))
        }
        for(const [name,id,view] of [
          ['conversation.chat.selection-actions','chat-extras-selection',SelectionActions],
          ['conversation.chat.user-actions','chat-extras-edit',EditAction],
          ['shell.overlay','chat-extras-comment',AnnotationComposer],
          ['conversation.input.overlay','chat-extras-notes',AnnotationList],
          ['conversation.input.left','chat-extras-new-side',SideNewButton],
        ]) ctx.effect(()=>ctx.slots.inject(name,()=>ctx.slots.register({name,id,locale:NS,order:20},view)),id)
        ctx.effect(()=>{
          const css=document.createElement('style')
          css.textContent=`
.ce,.ce *{corner-shape:round}
.ce {--ink:var(--dsw-alias-label-primary,#1b1e21);--sub:var(--dsw-alias-label-tertiary,#909193);--line:var(--dsw-alias-border-l2,#eaeaea);--paper:var(--dsw-alias-bg-layer-2,#fff);--hover:var(--dsw-alias-interactive-bg-hover,#f3f3f3);font:13px/1.45 -apple-system,BlinkMacSystemFont,"PingFang SC",sans-serif;color:var(--ink);box-sizing:border-box}
.ce *, .ce *:before,.ce *:after{box-sizing:border-box}
.ce button,button.ce{cursor:pointer;background:none;color:inherit;font:inherit;border:0;padding:0;display:inline-flex;align-items:center;justify-content:center;flex-shrink:0}
.ce button:hover,button.ce:hover{background:var(--hover)}
.ce button:focus-visible,button.ce:focus-visible{outline:2px solid #0784ff;outline-offset:-2px}
.ce button:disabled{cursor:default;opacity:.5}
.ce svg{flex:none}
[data-selection-action-bar]:has(.ce-selection){background:transparent;border-radius:10px;overflow:visible;box-shadow:none}
[data-selection-action-bar]:has(.ce-selection)>button:first-child{display:none}
.ce-selection{display:inline-flex;background:var(--paper);box-shadow:0 3px 9px #00000015,0 0 0 .6px var(--line);border-radius:10px;overflow:hidden;white-space:nowrap}
.ce-selection button{font-size:13px;font-weight:500;line-height:19px;padding:5px 8px}
.ce-selection button+button{border-left:1px solid var(--line)}
.ce-pencil + [role=tooltip]{background:#1b1e21;color:white;corner-shape:round;border-radius:99px;padding:6px 12px;line-height:17px;font-size:13px;box-shadow:0 5px 15px #0002}
button.ce-new-side{width:26px;height:26px;border-radius:50%;color:var(--sub)}
button.ce-pencil{color:var(--sub);width:26px;height:26px;border-radius:50%;margin:0 -4px}
.ce-comment,.ce-panel{position:fixed;background:var(--paper);border:1px solid var(--line);z-index:2147483010;box-shadow:0 4px 15px #00000012,0 1px 3px #00000006}
.ce-comment{display:flex;align-items:center;gap:8px;padding:7px 8px 7px 15px;border-radius:23px;min-height:44px;box-shadow:0 1px 4px #0000000a}
.ce textarea{margin:0;background:transparent;color:inherit;resize:none;font:inherit;outline:none;border:0;padding:0;min-width:0;flex:1;line-height:21px;field-sizing:content;max-height:110px}
.ce textarea::placeholder{color:var(--sub)}
.ce .ce-up,.ce .ce-primary{border-radius:99px;background:var(--ink);color:var(--paper)}
.ce .ce-up{width:28px;height:28px}
.ce .ce-up:hover,.ce .ce-primary:hover{background:var(--ink);opacity:.84}
.ce-error{position:absolute;top:100%;left:12px;background:var(--paper);padding:6px;border-radius:6px;color:#c2362e}
::highlight(dsh-return-notes){background-color:rgba(137,82,230,.34)}
::highlight(dsh-chat-notes){background-color:rgba(30,139,255,.32)}
[data-composer-quote][data-ce-note]{display:none!important}
[data-conversation-content] [data-ce-replaced]{display:none!important}
.ce-strip{order:-1;display:flex;flex-wrap:wrap;align-items:stretch;gap:6px;padding:0 10px;justify-content:flex-start}
.ce .ce-origin,.ce-origin{color:light-dark(#6d45bf,#bda6ff);font-size:11px;font-weight:500}
.ce .ce-dest{position:absolute;left:12px;bottom:calc(100% + 4px);font:500 11px/18px -apple-system,sans-serif;padding:1px 7px;border-radius:8px;background:#0879db;color:white}
.ce[data-route=back] .ce-dest{background:#8250dc}
[data-conversation-variant=embedded] .ce-selection button{font-size:12px;padding:5px 7px}
.ce-comment[data-route=back] .ce-up{background:#7541cf;color:#fff}
/* Only an annotation-only turn replaces the host bubble. Mixed messages
   keep the native surface, with a quiet inline action beside the text. */
[data-message-bubble]:has(> [data-slot-factory="conversation.user.text"]:only-child > :only-child > [data-slot="conversation.user.text.node"]:only-child > .ce-sent){background:transparent;padding:0;border:0;box-shadow:none}
.ce-sent,.ce-edit-notes{display:inline-flex;max-width:100%;gap:6px;flex-wrap:wrap;align-items:center;vertical-align:middle;user-select:none}
[data-ce-mark-space]{padding-top:var(--ce-mark-padding)!important}
button.ce.ce-mark{position:fixed;z-index:900;height:27px;min-width:27px;padding:0 5px;border-radius:50% 50% 50% 4px;background:#0785ff;color:#fff;font:500 13px/1 -apple-system,sans-serif;font-variant-numeric:tabular-nums;box-shadow:0 0 0 1px #fff;user-select:none}
button.ce.ce-mark[data-note-origin=side]{background:#8250dc}
button.ce.ce-mark[data-cross]{background:light-dark(#f3f8ff,#192738);color:light-dark(#0768ce,#85c3ff);box-shadow:inset 0 0 0 1.5px #348bf0,0 0 0 1px #fff}
button.ce.ce-mark[data-cross][data-note-origin=side]{background:light-dark(#f7f2ff,#302440);color:light-dark(#6934bb,#d5b8ff);box-shadow:inset 0 0 0 1.5px #9663e8,0 0 0 1px #fff}
.ce.ce-comment .ce-stage-hint{background:var(--paper);color:var(--sub);box-shadow:0 0 0 1px var(--line);font-weight:400}
.ce-mark + [role=tooltip]{z-index:2147483011;pointer-events:none;corner-shape:round;border-radius:8px;padding:5px 8px;background:light-dark(#fff,#2d2d2d);color:light-dark(#202124,#e2e2e2);border:1px solid light-dark(#e4e4e4,#404040);font:400 14px/20px -apple-system,BlinkMacSystemFont,"PingFang SC",sans-serif;box-shadow:0 2px 6px #0000000d;overflow:hidden}
.ce-mark + [role=tooltip]>span{white-space:pre-wrap;overflow-wrap:anywhere;display:-webkit-box;-webkit-line-clamp:4;-webkit-box-orient:vertical;overflow:hidden}
body:has(.ce-selection,.ce-comment) .ce-mark + [role=tooltip]{display:none}
body:has([data-selection-action-bar] .ce-selection) button.ce.ce-mark{visibility:hidden;pointer-events:none}
.ce.ce-mark:focus-visible{outline:2px solid var(--ink);outline-offset:1px}
.ce-panel[data-note-origin=main] .ce-number{color:light-dark(#146cca,#76b8ff)}
.ce-panel[data-note-origin=side] .ce-number{color:light-dark(#7145bf,#bc9bfc)}
.ce .ce-summary{gap:5px;padding:0 12px 0 10px;min-height:32px;max-width:100%;border-radius:999px;border:1px solid light-dark(#e2e3e6,#484848);background:light-dark(#f6f6f7,#303030);color:light-dark(#292a2d,#e3e3e3);font:500 13px/20px -apple-system,BlinkMacSystemFont,"PingFang SC",sans-serif;white-space:nowrap;font-variant-numeric:tabular-nums;transition:background-color .12s,border-color .12s}
.ce .ce-summary:hover,.ce .ce-summary[aria-expanded=true]{background:light-dark(#eeeef0,#353535);border-color:light-dark(#dadbde,#4b4b4b)}
.ce-summary[data-note-origin=main] svg{color:light-dark(#2677ce,#83baff)}
.ce-summary[data-note-origin=side] svg{color:light-dark(#7442bf,#bf9fff)}
[data-slot="conversation.user.text.node"]:not(:only-child) > .ce-sent .ce-summary{min-height:24px;padding:0 5px;margin:0 2px 0 -4px;border:0;border-radius:6px;color:light-dark(#4b5363,#ceced2);background:transparent}
[data-slot="conversation.user.text.node"]:not(:only-child) > .ce-sent .ce-summary:is(:hover,[aria-expanded=true]){background:light-dark(#0000000a,#ffffff0e)}
[data-slot="conversation.user.text.node"]:not(:only-child) > .ce-sent:has(button+button) .ce-summary{padding:0 8px;margin:0;border-radius:99px;background:light-dark(#ffffffa8,#ffffff0d);box-shadow:inset 0 0 0 1px light-dark(#0000000d,#ffffff12)}
[data-slot="conversation.user.text.node"]:not(:only-child) > .ce-sent:has(button+button) .ce-summary:is(:hover,[aria-expanded=true]){background:light-dark(#fff,#ffffff1a)}
.ce-panel{--ink:light-dark(#202124,#e2e2e2);--sub:light-dark(#707378,#a5a5a5);--line:light-dark(#e9eaec,#404040);width:min(385px,100vw - 16px);max-height:321px;display:flex;flex-direction:column;overflow:hidden;padding:5px;border:0;border-radius:13px;background:light-dark(#fff,#2d2d2d);box-shadow:0 6px 24px #00000017,0 2px 5px #0000000a,0 0 0 1px light-dark(#0000000b,#ffffff08)}
.ce-scroll{min-height:0;overflow:auto;overscroll-behavior:contain;scrollbar-width:thin;scrollbar-color:transparent transparent}
.ce-scroll:hover,.ce-scroll:focus-within{scrollbar-color:light-dark(#0003,#ffffff30) transparent}
.ce-scroll:focus-visible{outline:1px solid var(--line);outline-offset:-1px;border-radius:8px}
.ce-scroll ol{margin:0;padding:0;list-style:none}
.ce-row{display:grid;grid-template-columns:max-content minmax(0,1fr) max-content;gap:9px;padding:11px 7px 11px 10px;line-height:19px;color:var(--sub);text-align:left}
.ce-row+.ce-row,.ce-panel footer{border-top:1px solid var(--line)}
.ce-number{font-size:13px;font-variant-numeric:tabular-nums;line-height:19px;min-width:12px}
.ce-entry{min-width:0}
.ce-entry small{font-size:12px;display:block;margin-top:6px}
.ce-entry button.ce-details,.ce-entry button.ce-note-text{display:block;width:100%;padding:0;text-align:left;font:inherit;white-space:pre-wrap;overflow-wrap:anywhere;user-select:text;border-radius:0;background:none}
.ce-entry button.ce-details{border-left:2px solid light-dark(#d7d7d8,#616163);padding-left:8px;font-size:12.5px;font-weight:400}
.ce-entry button.ce-note-text{margin-top:5px;color:var(--ink);font-size:13px;font-weight:500}
.ce-entry button.ce-empty-note,.ce-row[data-done] button.ce-note-text{color:var(--sub);font-weight:400}
.ce-entry button.ce-details:hover{color:var(--ink);border-color:currentColor}
.ce-entry button.ce-note-text:hover{text-decoration:underline;text-decoration-color:var(--line);text-underline-offset:3px}
.ce-tools{display:flex;align-items:flex-start;gap:1px;margin-top:-3px}
.ce-tools button{width:24px;height:24px;border-radius:7px}

@media (hover:hover){.ce-row:not(:hover):not(:focus-within) .ce-tools button:not(.ce-change-selection){opacity:0;pointer-events:none}}
.ce-tools button:hover{color:var(--ink)}
.ce-tools button.ce-delete:hover{color:light-dark(#b32419,#ff9189)}
.ce footer{display:flex;justify-content:flex-end;padding:5px 4px 0;gap:6px}
.ce footer button{border-radius:10px;padding:4px 10px;font-size:12px}
.ce-panel footer button{background:transparent;color:light-dark(#b32419,#ff9189)}
.ce-panel footer button:hover{background:#dd332218}
[data-chat-node-key]:has(> .ce-edit) > [data-slot="conversation.chat.node"]{display:none!important}
.ce-edit{display:flex;flex-direction:column;gap:12px;width:100%;min-width:0;padding:12px;border-radius:20px;background:light-dark(#f4f4f5,#2c2c2c);color:light-dark(#222,#e1e1e1);font-size:14px;line-height:22px}
.ce-edit textarea{display:block;flex:none;width:100%;min-height:36px;max-height:clamp(72px,38vh,420px);overflow-y:auto;overflow-wrap:anywhere;line-height:22px;font-weight:500;caret-color:currentColor;scrollbar-width:thin}
.ce-edit .ce-assets{display:flex;align-items:center;gap:10px;overflow-x:auto;overscroll-behavior-x:contain;padding:5px;margin:-5px;scrollbar-width:thin}
.ce-attachment{position:relative;display:flex;align-items:center;flex:none;gap:9px;height:58px;max-width:min(222px,95%);padding:0 13px 0 10px;border-radius:12px;background:light-dark(#fff,#383838);box-shadow:inset 0 0 0 1px light-dark(#0000000d,#ffffff0f)}
.ce-attachment:has(img){padding:0;width:58px}
.ce-attachment img{width:100%;height:100%;object-fit:cover;border-radius:inherit}
.ce-attachment span{min-width:0}
.ce-attachment b,.ce-attachment small{display:block;white-space:nowrap;text-overflow:ellipsis;overflow:hidden;font:500 13px/20px -apple-system,"PingFang SC",sans-serif}
.ce-attachment small{font-size:11px;line-height:16px;font-weight:400;color:light-dark(#777,#b3b3b3)}
.ce-attachment button{position:absolute;right:-4px;top:-4px;width:19px;height:19px;color:white;background:#262628e8;box-shadow:0 0 0 1px #ffffff40;border-radius:50%;opacity:0}
.ce-attachment:hover button,.ce-attachment:focus-within button{opacity:1}
.ce-attachment button:hover{background:#121214}
@media(hover:none){.ce-attachment button{opacity:1}}
.ce-edit-notes{align-self:flex-start}
.ce-edit-notes .ce-summary{background:light-dark(#fff,#373737)}
.ce-edit-fields{display:flex;flex-direction:column;gap:8px;max-height:clamp(80px,38vh,420px);overflow-y:auto;scrollbar-width:thin}
.ce-edit-fields textarea:only-child{min-height:36px}
.ce-edit-fields textarea:not(:only-child){min-height:22px}
.ce-edit-fields textarea.ce-edit-quote{padding:3px 10px;border-left:3px solid light-dark(#9daedd,#8192bf);color:light-dark(#505e7f,#bdc9ec);font-size:13px;line-height:20px;min-height:26px;font-weight:400}
.ce-edit-fields textarea::placeholder{color:light-dark(#858589,#9b9b9e);font-weight:400}
.ce-panel .ce-local-comment{display:block;width:100%;margin:4px 0 0;padding:6px 9px;font:inherit;color:var(--ink);background:light-dark(#f5f5f6,#232323);border-radius:8px;box-shadow:inset 0 0 0 1px var(--line)}
.ce-edit footer{align-items:center;gap:6px;padding:0}
.ce-edit footer button{padding:0 9px;height:28px;border-radius:10px;font-size:13px;font-weight:500;line-height:18px;box-shadow:inset 0 0 0 1px light-dark(#0002,#ffffff1a);background:light-dark(#fff6,#ffffff08)}
.ce-edit footer button:hover{background:light-dark(#0001,#ffffff12)}
.ce-edit footer .ce-attach{width:30px;height:30px;margin:-1px 0 -1px -3px;padding:0;border-radius:50%;background:transparent;box-shadow:none;color:light-dark(#62646b,#cdcdcf)}
.ce-edit footer .ce-attach:hover{background:light-dark(#0001,#ffffff14);color:inherit}
.ce-edit[data-drop]{box-shadow:inset 0 0 0 2px light-dark(#3975ed,#7aa5ff);background:light-dark(#edf3ff,#292f3b)}
.ce-edit footer .ce-primary{border-radius:10px;background:light-dark(#232323,#e2e2e2);color:light-dark(#fff,#252525);box-shadow:none}
.ce-edit footer .ce-primary:hover{background:light-dark(#393939,#fff);opacity:1}
.ce-edit footer .ce-primary:disabled{opacity:.42}
.ce-edit small{margin-right:auto;min-width:0;font-size:12px;line-height:17px;color:light-dark(#707074,#aaa)}
.ce-edit p{margin:0;font-size:13px;line-height:18px;color:light-dark(#ac2c23,#ff9d94)}
.ce.ce-flash{position:fixed;bottom:24px;left:50%;transform:translateX(-50%);z-index:2147483012;display:flex;align-items:center;gap:8px;padding:6px 8px 6px 12px;border-radius:18px;box-shadow:0 3px 16px #0002,0 0 0 1px var(--line);background:var(--paper);max-width:90vw}
.ce-flash button,.ce-review button,.ce-choices button,.ce-entry button.ce-expand{padding:3px 6px;border-radius:7px;font-size:12px}
.ce-flash button:first-child,.ce button[aria-pressed=true],.ce .ce-choices button{color:light-dark(#1364c9,#85bbff)}
.ce-empty{padding:16px;color:var(--sub);text-align:center}
.ce-entry button.ce-expand{display:flex;margin:3px 0 0;padding:1px 2px;color:var(--sub)}
.ce-edit .ce-controls{display:flex;flex-wrap:wrap;gap:3px 8px;align-items:center}
.ce-edit footer .ce-controls button{height:auto;min-height:20px;padding:0;color:inherit;font:inherit;box-shadow:none;background:none;white-space:normal;flex-shrink:1;text-align:left}
.ce-edit footer .ce-controls button.ce-history{width:27px;height:27px;border-radius:50%;flex-shrink:0}
.ce-edit footer .ce-controls button.ce-history:is(:hover,[aria-expanded=true]){background:var(--hover);color:var(--ink)}
.ce-edit .ce-controls{flex:1;gap:2px;line-height:18px;font-variant-numeric:tabular-nums}
.ce-controls .ce-pager{display:inline-flex;align-items:center;white-space:nowrap}
.ce-controls .ce-impact{margin-left:auto;text-align:right;padding:0 4px}
.ce .ce-review-controls{display:flex;align-items:center;justify-content:flex-end;flex-wrap:wrap;gap:4px;margin-top:1px}
.ce-review-controls button{min-width:27px;border-radius:7px;font-size:12px;color:var(--sub);padding:3px 6px}
.ce-review-controls button:hover{color:var(--ink)}
.ce-tools .ce-status{display:grid;place-items:center;cursor:pointer;width:24px;height:24px}
.ce-status input{appearance:auto;width:14px;height:14px;accent-color:light-dark(#545963,#bfc2ca);margin:0;cursor:pointer}
.ce-row[data-done] button.ce-note-text{text-decoration:line-through;text-decoration-color:var(--sub)}
.ce .ce-change-selection{font-size:12px;white-space:nowrap;width:auto;padding:3px 5px;color:var(--sub);border-radius:6px}
.ce-entry button.ce-details{font-size:13px;color:light-dark(#50545b,#c6c9ce)}
.ce-entry button.ce-details:hover{color:var(--ink)}
.ce-entry button.ce-note-text:hover{cursor:text;text-decoration:none;background:var(--hover)}
.ce-selection{white-space:normal;flex-wrap:wrap;max-width:min(460px,90vw)}
.ce-selection button{white-space:nowrap}
`
          document.head.append(css)
          return ()=>css.remove()
        },'chat-extras: selection and annotation styles')

        // ── 5 会话浏览器 ──────────────────────────────────────────────────
        const SESSIONS_ADDRESS = 'dsh-resource://chat-extras/sessions'
        const pinnedSessions = new Set()

        function SessionsTab(props) {
          const list = React.useSyncExternalStore(
            callback => ctx.sessions.list.subscribe(callback),
            () => ctx.sessions.list.getSnapshot(),
          )
          const [, bump] = React.useReducer(x => x + 1, 0)
          const rows = (list.ids || []).map(id => list.byId[id]).filter(Boolean)
          rows.sort((a, b) => (pinnedSessions.has(b.id) ? 1 : 0) - (pinnedSessions.has(a.id) ? 1 : 0) || (b.updatedAt || 0) - (a.updatedAt || 0))
          const rowStyle = { display: 'flex', gap: '8px', alignItems: 'center', padding: '6px 8px', borderRadius: '8px', width: '100%', border: 'none', background: 'transparent', color: 'inherit', textAlign: 'left', cursor: 'pointer', fontFamily: 'var(--dsw-font-family)', fontSize: 'var(--dsw-font-xs-13)' }
          return h('div', { 'data-chat-extras-sessions': '', style: { padding: '8px', overflow: 'auto', height: '100%' } }, [
            h('div', { key: 't', style: { fontWeight: 600, padding: '4px 8px' } }, props.t('sessionsTitle')),
            rows.length === 0 ? h('div', { key: 'e', style: { opacity: 0.6, padding: '4px 8px' } }, props.t('sessionsEmpty')) : null,
            ...rows.map(row => h('div', { key: row.id, style: { display: 'flex', alignItems: 'center' } }, [
              h('button', { key: 'open', type: 'button', style: rowStyle, onClick: () => { ctx.uiWorkspace.openSession(row.id) } }, [
                h('span', { key: 'i', style: { flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' } }, row.displayTitle || row.title || row.id),
                row.origin === 'side' ? h('span', { key: 'o', style: { opacity: 0.5, fontSize: '11px' } }, 'side') : null,
              ]),
              h('button', { key: 'pin', type: 'button', title: pinnedSessions.has(row.id) ? 'Unpin' : 'Pin', onClick: () => { pinnedSessions.has(row.id) ? pinnedSessions.delete(row.id) : pinnedSessions.add(row.id); bump() }, style: { border: 'none', background: 'transparent', color: 'inherit', cursor: 'pointer', opacity: 0.6 } }, pinnedSessions.has(row.id) ? '★' : '☆'),
            ])),
          ])
        }

        ctx.effect(() => ctx.sidebarRightTabs.register({
          id: 'chat-extras-sessions',
          kind: 'chat-extras-sessions',
          patterns: [`${SESSIONS_ADDRESS}**`],
          canOpen: address => address.startsWith(SESSIONS_ADDRESS),
          title: () => '会话',
        }), 'chat-extras: sessions tab type')

        ctx.effect(() => ctx.slots.inject('sidebar.right.pane.tab', () => ctx.slots.register({
          name: 'sidebar.right.pane.tab', key: 'chat-extras-sessions', locale: NS,
        }, SessionsTab)), 'chat-extras: sessions tab body')

        ctx.effect(() => ctx.commandUi.register({
          name: 'pause',
          label: () => '暂停',
          description: () => '暂停正在进行的回合（步骤边界）',
          available: () => true,
          ui: { kind: 'action', run: session => { void fetch('/chat-extras/api/pause', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ sessionId: session.sessionId }) }) } },
        }), 'chat-extras: /pause command')

        ctx.effect(() => ctx.commandUi.register({
          name: 'resume',
          label: () => '继续',
          description: () => '继续被暂停的回合 / 会话',
          available: () => true,
          ui: { kind: 'action', run: session => { void fetch('/chat-extras/api/resume', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ sessionId: session.sessionId }) }) } },
        }), 'chat-extras: /resume command')

        ctx.effect(() => ctx.commandUi.register({
          name: 'sessions',
          label: () => '会话浏览器',
          description: () => '在侧边栏浏览并打开任意会话',
          available: () => true,
          ui: { kind: 'action', run: session => { ctx.sidebarRight.openResourceIn(session.sessionId, SESSIONS_ADDRESS) } },
        }), 'chat-extras: /sessions command')

        ctx.effect(() => ctx.slots.inject('shell.overlay', () => ctx.slots.register({
          name: 'shell.overlay', id: 'chat-extras-rewind-picker', locale: NS,
        }, RewindPicker)), 'chat-extras: rewind picker')

        ctx.effect(() => ctx.commandUi.register({
          name: 'rewind',
          label: () => '撤回对话',
          description: () => '回退对话到某条消息之前',
          available: () => true,
          ui: { kind: 'action', run: session => { void openRewind(session.sessionId) } },
        }), 'chat-extras: /rewind command')
      },
    }
  },
})
