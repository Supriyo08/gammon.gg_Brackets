export default function Connector({ connector }) {
  return (
    <path
      d={connector.path}
      fill="none"
      stroke={connector.color}
      strokeWidth={1.5}
      strokeDasharray={connector.dashed ? '6,3' : 'none'}
      strokeOpacity={connector.dashed ? 0.6 : 0.8}
    />
  );
}
