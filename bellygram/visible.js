// SQL fragment: which posts (alias p, author alias u) viewer $1 may see.
// Hides private accounts from non-followers, blocked pairs, and close-friends-only posts.
module.exports.VIS=`(not u.deactivated or p.user_id=$1) and (not u.private or p.user_id=$1 or exists(select 1 from user_follows f where f.follower=$1 and f.followee=p.user_id and f.approved))
 and not exists(select 1 from user_lists b where b.kind='blocked' and ((b.user_id=$1 and b.target=p.user_id) or (b.user_id=p.user_id and b.target=$1)))
 and (not p.close_only or p.user_id=$1 or exists(select 1 from user_lists c where c.kind='close' and c.user_id=p.user_id and c.target=$1))
 and (not coalesce(p.sensitive,false) or (extract(year from age(current_date,(select dob from users where id=$1)))>=18 and coalesce((select settings->>'sensitiveLevel' from users where id=$1),'teen')='adult' and coalesce((select (settings->>'hideAdultContent')::boolean from users where id=$1),true)=false))`;
