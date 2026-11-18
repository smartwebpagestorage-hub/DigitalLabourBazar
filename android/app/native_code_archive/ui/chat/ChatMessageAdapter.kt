package in.smartkaam.ui.chat

import android.graphics.Color
import android.view.Gravity
import android.view.LayoutInflater
import android.view.View
import android.view.ViewGroup
import android.widget.LinearLayout
import android.widget.TextView
import androidx.recyclerview.widget.RecyclerView
import in.smartkaam.R
import in.smartkaam.data.model.ChatMessageModel

class ChatMessageAdapter(
    private var messages: List<ChatMessageModel>
) : RecyclerView.Adapter<ChatMessageAdapter.MessageViewHolder>() {

    class MessageViewHolder(itemView: View) : RecyclerView.ViewHolder(itemView) {
        val llMessageContainer: LinearLayout = itemView.findViewById(R.id.llMessageContainer)
        val llBubble: LinearLayout = itemView.findViewById(R.id.llBubble)
        val tvMessageText: TextView = itemView.findViewById(R.id.tvMessageText)
        val tvMessageTime: TextView = itemView.findViewById(R.id.tvMessageTime)
    }

    override fun onCreateViewHolder(parent: ViewGroup, viewType: Int): MessageViewHolder {
        val view = LayoutInflater.from(parent.context).inflate(R.layout.item_chat_message, parent, false)
        return MessageViewHolder(view)
    }

    override fun onBindViewHolder(holder: MessageViewHolder, position: Int) {
        val msg = messages[position]
        holder.tvMessageText.text = msg.text
        holder.tvMessageTime.text = msg.timestamp

        if (msg.isMe) {
            holder.llMessageContainer.gravity = Gravity.END
            holder.llBubble.setBackgroundColor(Color.parseColor("#F59E0B"))
            holder.tvMessageText.setTextColor(Color.parseColor("#0F172A"))
            holder.tvMessageTime.setTextColor(Color.parseColor("#451A03"))
        } else {
            holder.llMessageContainer.gravity = Gravity.START
            holder.llBubble.setBackgroundColor(Color.parseColor("#1E293B"))
            holder.tvMessageText.setTextColor(Color.parseColor("#FFFFFF"))
            holder.tvMessageTime.setTextColor(Color.parseColor("#94A3B8"))
        }
    }

    override fun getItemCount(): Int = messages.size

    fun addMessage(msg: ChatMessageModel) {
        messages = messages + msg
        notifyItemInserted(messages.size - 1)
    }
}

