// 引入 vitest 的核心 API
import { describe, it, expect } from 'vitest';

// 假设 time.ts 中有这样一个函数，我们先在这里定义它以便演示
// 实际情况下，您应该从 './time' 导入它
const getGreeting = (hour: number): string => {
  if (hour < 12) {
    return '早上好';
  }
  if (hour < 18) {
    return '下午好';
  }
  return '晚上好';
};

// describe 用于创建一个测试套件，将相关的测试组织在一起
describe('时间工具函数测试', () => {

  // it (或 test) 用于定义一个具体的测试用例
  it('应该在上午返回“早上好”', () => {
    // expect 是断言函数，用来检查一个值是否满足某个条件
    // .toBe() 是一个匹配器，用来判断两个值是否完全相等
    expect(getGreeting(9)).toBe('早上好');
  });

  it('应该在下午返回“下午好”', () => {
    expect(getGreeting(14)).toBe('下午好');
  });

  it('应该在晚上返回“晚上好”', () => {
    expect(getGreeting(20)).toBe('晚上好');
  });

});
