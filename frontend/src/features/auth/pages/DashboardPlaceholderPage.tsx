import { getNavItemsForRole, type RouteDefinition } from '../../../app/routes';
import { useAuth } from '../../../hooks/useAuth';
import StatusBadge from '../../../components/common/StatusBadge';
export default function DashboardPlaceholderPage({route,onNavigate}:{route:RouteDefinition;onNavigate:(path:string)=>void}){
 const {currentUser}=useAuth();if(!currentUser)return null;
 const business=currentUser.role==='business';const prefix=business?'/business':'/organization';
 const actions=business?[['Publish food','Share available surplus with organizations.','/listings'],['Review incoming requests','Respond to requests for existing donations.','/requests'],['Find food needs','See what organizations need.','/food-needs']]:[['Browse donations','Find food currently available.','/browse'],['Request food','Publish an unmet need for businesses.','/food-needs'],['Track requests','Review your existing donation requests.','/requests']];
 const isHome=route.path===prefix;
 return <section className="dash-card"><StatusBadge status={currentUser.accountStatus}/><h2>{isHome?`Welcome, ${currentUser.fullName}`:route.title}</h2><p>{route.description}</p>{isHome?<><h3>What would you like to do?</h3><div className="dash-grid">{actions.map(([title,description,path])=><button type="button" className="dash-quick-card" key={path} onClick={()=>onNavigate(prefix+path)}><strong>{title}</strong><span>{description}</span></button>)}</div><h3>Manage coordination</h3><div className="dash-grid">{getNavItemsForRole(currentUser.role).filter(item=>!actions.some(a=>prefix+a[2]===item.path)&&item.path!==prefix).map(item=><button type="button" className="dash-quick-card" key={item.path} onClick={()=>onNavigate(item.path)}><strong>{item.title}</strong><span>{item.description}</span></button>)}</div></>:<p role="status">This section is not available yet.</p>}</section>;
}
