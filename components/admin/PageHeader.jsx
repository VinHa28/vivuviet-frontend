export default function PageHeader({ title, description, extra }) {
  return (
    <div className="flex flex-wrap justify-between items-end gap-4 mb-4 lg:mb-6">
      <div>
        <h1 className="text-2xl lg:text-3xl font-bold text-text-primary mb-1">{title}</h1>
        {description && <p className="text-text-secondary">{description}</p>}
      </div>
      {extra && <div className="flex flex-wrap gap-3">{extra}</div>}
    </div>
  );
}
