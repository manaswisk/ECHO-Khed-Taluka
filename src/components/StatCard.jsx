
function StatCard({ title, count, description, icon: Icon, color }) {
  return (
    <div className="stat-card">
      <div className="stat-top">
        <span>{title}</span>
        <Icon size={21} color={color} />
      </div>

      <h2>{count}</h2>
      <p>{description}</p>
    </div>
  );
}

export default StatCard;
