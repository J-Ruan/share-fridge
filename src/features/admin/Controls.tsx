import { ArchiveRestore, Download, RotateCcw, Trash2 } from 'lucide-react'
import { actions, exportBackup } from '../../store'
import type { DemoState } from '../../store'
import type { Confirm } from './ui'
import { Panel } from './ui'

export function Controls({
  state,
  confirm,
  notify,
}: {
  state: DemoState
  confirm: Confirm
  notify: (message: string) => void
}) {
  return (
    <Panel title="演示数据工具" aside={<span className="ad-meta">当前浏览器</span>}>
      <div className="ad-tools">
        <div>
          <span className="ad-station-icon">
            <Download size={21} />
          </span>
          <div>
            <h3>JSON 数据备份</h3>
            <p>包含设备、格口和订单。</p>
          </div>
          <button
            className="ad-btn"
            onClick={() => {
              try {
                exportBackup(state)
                notify('JSON 数据备份已生成')
              } catch {
                notify('导出失败，请重新尝试')
              }
            }}
          >
            导出 JSON
          </button>
        </div>
        <div>
          <span className="ad-station-icon">
            <ArchiveRestore size={21} />
          </span>
          <div>
            <h3>恢复设备</h3>
            <p>还原维护和温度状态，保留订单。</p>
          </div>
          <button
            className="ad-btn"
            onClick={() =>
              confirm({
                title: '恢复初始设备状态',
                description:
                  '将设备和可用储物格恢复至初始维护配置，现有订单继续保留。',
                label: '确认恢复',
                perform: actions.restoreDevices,
                success: '已恢复初始设备状态',
              })
            }
          >
            恢复初始设备状态
          </button>
        </div>
        <div>
          <span className="ad-station-icon warning">
            <Trash2 size={21} />
          </span>
          <div>
            <h3>清空订单</h3>
            <p>释放关联的储物格。</p>
          </div>
          <button
            className="ad-btn danger"
            onClick={() =>
              confirm({
                title: '清空演示订单',
                description:
                  '当前浏览器内的全部订单将被删除，营业额与统计图表会同步更新。此操作无法撤销。',
                label: '确认清空',
                perform: actions.clearOrders,
                success: '演示订单已清空',
                danger: true,
              })
            }
          >
            清空演示订单
          </button>
        </div>
        <div>
          <span className="ad-station-icon warning">
            <RotateCcw size={21} />
          </span>
          <div>
            <h3>重新开始演示</h3>
            <p>用初始示例覆盖当前演示数据。</p>
          </div>
          <button
            className="ad-btn danger"
            onClick={() =>
              confirm({
                title: '重置演示数据',
                description:
                  '将覆盖当前浏览器内全部设备、储物格及订单，重新生成初始示例数据。此操作无法撤销。',
                label: '确认重置',
                perform: actions.reset,
                success: '已重置为初始演示数据',
                danger: true,
              })
            }
          >
            重置演示数据
          </button>
        </div>
      </div>
    </Panel>
  )
}
