Deno.serve(async (req) => {
    const corsHeaders = {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
        'Access-Control-Allow-Methods': 'POST, GET, OPTIONS, PUT, DELETE, PATCH',
        'Access-Control-Max-Age': '86400',
        'Access-Control-Allow-Credentials': 'false'
    };

    if (req.method === 'OPTIONS') {
        return new Response(null, { status: 200, headers: corsHeaders });
    }

    try {
        // 解析请求数据
        const requestData = await req.json();
        const { characterInfo, theme, userId } = requestData;

        // 验证必需参数
        if (!characterInfo || !theme) {
            throw new Error('缺少必需参数：角色信息或主题');
        }

        // 获取 Supabase 客户端
        const supabaseUrl = Deno.env.get('SUPABASE_URL');
        const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
        
        if (!supabaseUrl || !supabaseServiceKey) {
            throw new Error('Supabase 配置缺失');
        }

        // 构建故事提示词
        const storyPrompt = `请为以下角色创作一个${theme}主题的儿童故事：

角色信息：
- 姓名：${characterInfo.name}
- 年龄：${characterInfo.age}岁
- 性别：${characterInfo.gender === 'boy' ? '男孩' : '女孩'}
- 性格：${characterInfo.personality || '活泼开朗'}
- 兴趣：${characterInfo.interests || '探险和发现新事物'}
- 教育目标：${characterInfo.education_goals || '培养勇气和智慧'}

请创作一个适合${characterInfo.age}岁儿童的${theme}故事，故事应该：
1. 情节简单有趣，适合儿童理解
2. 传递正面价值观
3. 长度适中（800-1200字）
4. 包含教育意义
5. 语言生动有趣

请以以下格式返回：
{
  "title": "故事标题",
  "content": "故事正文内容"
}`;

        // 模拟AI生成的故事（因为没有真实的AI API密钥）
        const mockStories = {
            '睡前故事': {
                title: `${characterInfo.name}的月亮朋友`,
                content: `在一个宁静的夜晚，小${characterInfo.name}躺在床上，透过窗户看到了明亮的月亮。月亮姐姐温柔地对${characterInfo.name}说："小朋友，我来给你讲一个关于勇气的故事。"

${characterInfo.name}闭上眼睛，月亮姐姐的声音就像摇篮曲一样轻柔。故事讲的是一只小兔子如何在森林中帮助其他小动物的故事。小兔子虽然年纪小，但是有一颗善良的心，它帮助迷路的小鹿找到回家的路，帮助哭泣的小鸟找到妈妈，还帮助饥饿的小松鼠找到了过冬的食物。

"就像你一样，${characterInfo.name}，"月亮姐姐说，"虽然你年纪小，但你也能帮助别人。明天醒来后，记得对你身边的人多一些关爱哦。"

${characterInfo.name}微笑着进入了甜美的梦乡，梦里他和月亮姐姐一起在星空中漫步，成为了最好的朋友。

从那以后，${characterInfo.name}变得更加勇敢和善良，经常帮助身边的人，成为了大家最喜欢的小朋友。`
            },
            '冒险故事': {
                title: `${characterInfo.name}的神秘宝藏`,
                content: `${characterInfo.name}是一个勇敢的小${characterInfo.gender === 'boy' ? '男孩' : '女孩'}，今天他决定去探索后山的神秘洞穴。

"我要找到传说中的宝藏！"${characterInfo.name}兴奋地对妈妈说，然后背着小背包出发了。

走进洞穴后，${characterInfo.name}发现这里并不黑暗，因为洞壁上镶嵌着会发光的彩色水晶。越往深处走，${characterInfo.name}越发现这个洞穴的美丽。

突然，${characterInfo.name}听到了微弱的哭声。循着声音找去，他发现了一只受伤的小鸟。小鸟的翅膀被荆棘划伤了，正在痛苦地哭泣。

${characterInfo.name}立刻忘记了找宝藏的事情，温柔地帮助小鸟包扎伤口。"别怕，小鸟，我会照顾你的。"${characterInfo.name}轻声安慰道。

当${characterInfo.name}帮助小鸟包扎好伤口后，奇迹发生了！洞穴深处传来了一道温暖的光芒，原来真正的宝藏不是金银财宝，而是一颗善良的心。

"谢谢你，善良的小朋友，"一个神秘的声音说道，"你找到了世界上最珍贵的宝藏——一颗愿意帮助别人的心。"

${characterInfo.name}带着小鸟安全回到了家，虽然没有找到金银财宝，但他觉得自己找到了比宝藏更珍贵的东西。`
            },
            '教育故事': {
                title: `${characterInfo.name}的智慧课堂`,
                content: `${characterInfo.name}在学校里遇到了一件让他困惑的事情。数学老师出了一道难题，班上的同学们都答不出来，大家都很着急。

${characterInfo.name}看着题目，脑子里一片空白。"这道题太难了，"他想，"也许我应该直接放弃。"

就在这时，${characterInfo.name}想起了爷爷曾经说过的话："遇到困难时，不要急着放弃，要静下心来思考。"

于是，${characterInfo.name}深呼吸一口气，仔细地观察题目。他发现这道题其实就像搭积木一样，需要一步一步地搭建。

${characterInfo.name}先在草稿纸上画了图形，然后列出了已知的条件。虽然过程有些困难，但他没有放弃。

经过仔细思考，${characterInfo.name}终于找到了解题的方法！当他举手回答问题时，不仅给出了正确答案，还详细地解释了解题思路。

数学老师高兴地说："${characterInfo.name}，你不仅答对了题目，更重要的是你展现了坚持不懈的精神。"

从那天起，${characterInfo.name}明白了：学习就像探险一样，虽然路上会有困难，但只要不放弃，就一定能够找到答案。`
            },
            '友情故事': {
                title: `${characterInfo.name}和最好的朋友`,
                content: `${characterInfo.name}有一个最好的朋友叫小明，他们一起度过了许多快乐的时光。

有一天，${characterInfo.name}带着新买的玩具去学校，小明看到了很羡慕。"哇，这个玩具好酷啊！"小明说。

${characterInfo.name}看着小明渴望的眼神，心里很矛盾。这个玩具是爸爸送给他的生日礼物，他很喜欢，但又不想看到朋友不开心。

${characterInfo.name}想起了一句话："真正的快乐在于与他人分享。"于是，他毫不犹豫地把玩具递给了小明："我们一起玩吧！"

小明惊喜地看着${characterInfo.name}："真的吗？你愿意和我分享？"

"当然！我们是朋友嘛！"${characterInfo.name}笑着说。

他们一起玩了一整天，笑声充满了整个操场。小明也带来了自己最喜欢的漫画书，和${characterInfo.name}一起分享。

那天放学时，${characterInfo.name}发现，虽然玩具分享出去了，但他获得的快乐却比之前更多了。

"${characterInfo.name}，"小明说，"谢谢你让我明白，友情比任何东西都珍贵。"

从那以后，${characterInfo.name}和小明成为了最好的朋友，他们总是互相帮助，分享快乐，一起成长。`
            },
            '童话故事': {
                title: `${characterInfo.name}的魔法花园`,
                content: `${characterInfo.name}在奶奶家发现了一个神奇的花园。花园里的花朵会唱歌，蝴蝶会跳舞，一切都像童话故事里一样美丽。

"欢迎来到魔法花园，小朋友。"一个温柔的声音说道。原来是花园的守护精灵出现了。

精灵告诉${characterInfo.name}："这个花园需要你的帮助才能保持魔法。如果你能找到三颗善良的心，花园就能永远保持美丽。"

${characterInfo.name}兴奋地接受了任务。第一颗心在公园里，${characterInfo.name}帮助了一位摔倒的小妹妹，温柔地扶她起来。第二颗心在学校里，${characterInfo.name}主动帮助老师整理教室。第三颗心在家里，${characterInfo.name}帮妈妈做家务。

当${characterInfo.name}找到这三颗善良的心时，魔法花园变得更加美丽了！所有的花朵都在为他歌唱，蝴蝶为他跳舞。

"你有一颗真正善良的心，"精灵说，"现在这个魔法花园永远都属于你了。"

${characterInfo.name}开心地笑了，他明白了真正的魔法不在花园里，而在他自己的心里。

从那以后，${characterInfo.name}变得更加善良，总是用自己的爱心帮助别人，成为了大家心中的小天使。`
            },
            '科学故事': {
                title: `${characterInfo.name}的太空探险`,
                content: `${characterInfo.name}对太空充满了好奇，他总是问爸爸："太空中有什么呢？"

有一天，${characterInfo.name}在科学博物馆里看到了一个模拟太空舱。他好奇地走进去，突然一道亮光闪过，他发现自己真的飞到了太空中！

"哇！太神奇了！"${characterInfo.name}兴奋地说。

在太空中，${characterInfo.name}遇到了一个友善的外星人朋友。外星人告诉他："我是来自科学星球的研究员，我正在研究地球上的小朋友。"

${characterInfo.name}和外星人一起探索了月球、火星，还看到了美丽的土星环。外星人向他解释了为什么月亮会有圆缺，为什么地球会绕着太阳转。

"科学真有趣！"${characterInfo.name}说，"原来宇宙中有这么多奥秘等待我们去发现。"

外星人送给${characterInfo.name}一个特殊的望远镜："这个望远镜能让你看到更多宇宙的奥秘。记住，科学研究需要好奇心和坚持不懈的努力。"

当${characterInfo.name}回到地球时，他发现自己的房间里真的多了一个神奇的望远镜。从那天起，${characterInfo.name}立志要成为一名科学家，去探索宇宙的奥秘。

"我要用科学的力量让世界变得更美好！"${characterInfo.name}坚定地说。`
            }
        };

        // 根据主题返回对应的故事
        const story = mockStories[theme] || mockStories['睡前故事'];

        // 保存故事到数据库
        try {
            // 验证 character_id 是否为有效的 UUID 格式
            const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
            const isValidUuid = uuidRegex.test(characterInfo.id);
            
            const saveResponse = await fetch(`${supabaseUrl}/rest/v1/stories`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${supabaseServiceKey}`,
                    'apikey': supabaseServiceKey,
                    'Content-Type': 'application/json',
                    'Prefer': 'return=minimal'
                },
                body: JSON.stringify({
                    user_id: userId,
                    character_id: isValidUuid ? characterInfo.id : null,
                    title: story.title,
                    content: story.content,
                    theme: theme,
                    created_at: new Date().toISOString()
                })
            });

            if (!saveResponse.ok) {
                const errorText = await saveResponse.text();
                console.error('Error saving story:', errorText);
            }
        } catch (saveError) {
            console.error('Error saving story to database:', saveError);
        }

        // 返回成功响应
        return new Response(JSON.stringify({
            success: true,
            data: {
                story: story
            }
        }), {
            headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        });

    } catch (error) {
        console.error('Story generation error:', error);
        
        // 返回错误响应
        const errorResponse = {
            success: false,
            error: {
                code: 'STORY_GENERATION_ERROR',
                message: error.message || '故事生成失败'
            }
        };

        return new Response(JSON.stringify(errorResponse), {
            status: 500,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        });
    }
});