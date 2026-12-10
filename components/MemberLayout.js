import Sidebar from './Sidebar';import Topbar from './Topbar';import Abertura from './Abertura'
export default function MemberLayout({profile,title,children}){return <div className="app-shell"><Abertura/><Sidebar profile={profile}/><main className="content"><Topbar title={title} profile={profile}/>{children}</main></div>}
