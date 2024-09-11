export default function ForBidden() {
  return (
    <div className="mt-[100px] flex justify-center">
      <div className="flex items-center">
        <div className="text-[128px] text-[#e7505a] code">403</div>
        <div className="ml-[40px] text-[20px]">
          <div>Oops! 没有权限</div>
          <div>没有权限，请联系管理员</div>
        </div>
      </div>
    </div>
  )
}
