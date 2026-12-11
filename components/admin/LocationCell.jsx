/** Ô "Tỉnh / điểm đến" trong bảng admin. record có province, destination đã populate. */
export default function LocationCell({ record }) {
  if (!record?.province) return <span className="text-gray-400">—</span>;
  return (
    <div>
      <div>{record.province.name}</div>
      {record.destination && <div className="text-xs text-gray-500">{record.destination.name}</div>}
    </div>
  );
}

export const locationColumn = {
  title: "Tỉnh / điểm đến",
  key: "location",
  render: (_, record) => <LocationCell record={record} />,
};
