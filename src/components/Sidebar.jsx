import { NavLink } from 'react-router-dom'
import { 
  LayoutDashboard, 
  Wallet, 
  ArrowLeftRight, 
  Receipt, 
  CreditCard, 
  Landmark,
  Building2 
} from 'lucide-react'

const navItems = [
  { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/accounts', icon: Wallet, label: 'Accounts' },
  { to: '/transactions', icon: Receipt, label: 'Transactions' },
  { to: '/transfer', icon: ArrowLeftRight, label: 'Transfer' },
  { to: '/cards', icon: CreditCard, label: 'Cards' },
  { to: '/loans', icon: Landmark, label: 'Loans' },
]

export default function Sidebar() {
  return (
    <aside className="w-64 bg-white border-r border-slate-200 flex flex-col">
      <div className="h-16 flex items-center px-6 border-b border-slate-200">
        <Building2 className="w-8 h-8 text-primary-600" />
        <span className="ml-3 text-xl font-bold text-slate-800">NexaBank</span>
      </div>
      
      <nav className="flex-1 p-4 space-y-1">
        {navItems.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              `flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-all duration-200 ${
                isActive
                  ? 'nav-active text-white'
                  : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
              }`
            }
          >
            <Icon className="w-5 h-5" />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>
      
      <div className="p-4 border-t border-slate-200">
        <div className="flex items-center gap-3 px-4 py-3">
          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary-500 to-primary-700 flex items-center justify-center text-white font-semibold text-sm">
            JD
          </div>
          <div>
            <div className="font-semibold text-slate-800 text-sm">John Doe</div>
            <div className="text-xs text-slate-500">john.doe@email.com</div>
          </div>
        </div>
      </div>
    </aside>
  )
}