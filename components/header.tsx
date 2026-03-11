export default function Header() {
    const tabs = ['map','missions','tech','team','data','store']
    return <div className="flex justify-between items-center mx-12 my-6">
        <div className="flex gap-8">
            {tabs.map((tab,k) => (
                <p key={k} className="font-bold text-2xl">{tab.toUpperCase()}</p>
            ))}
        </div>
        <div className="flex gap-8">
            <p className="text-xl">PT 20</p>
            <p className="text-xl">MO 3758</p>
        </div>
    </div>
}